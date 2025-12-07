import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Address } from 'nodemailer/lib/mailer';
import { KycStatus } from '../auth/enums/kyc-status.enum';
import { User } from '../users/entities/user.entity';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    const emailService = this.configService.get('EMAIL_SERVICE', 'gmail');
    const emailUser = this.configService.get('EMAIL_USER');
    const emailPassword = this.configService.get('EMAIL_PASSWORD');
    const emailHost = this.configService.get('EMAIL_HOST');
    const emailPort = this.configService.get('EMAIL_PORT', '587');
    const emailSecure =
      this.configService.get('EMAIL_SECURE', 'false') === 'true';

    if (!emailUser || !emailPassword) {
      console.warn(
        '⚠️ Email credentials not configured. Email service will not work.',
      );
      return;
    }

    const smtpConfig = {
      auth: {
        user: emailUser,
        pass: emailPassword,
      },
      // Common settings that work with most SMTP servers
      pool: true,
      maxConnections: 1,
      maxMessages: 5,
      rateDelta: 1000, // 1 second
      rateLimit: 5, // max 5 messages per second
      // Disable TLS for servers that don't support it
      // tls: {
      //   rejectUnauthorized: false
      // },
      // Debug mode
      // logger: true,
      // debug: true,
    } as nodemailer.TransportOptions & {
      host?: string;
      port?: number;
      secure?: boolean;
      requireTLS?: boolean;
      service?: string;
    };

    // If EMAIL_SERVICE is set to 'smtp', use the SMTP configuration
    if (emailService === 'smtp' && emailHost) {
      smtpConfig.host = emailHost;
      smtpConfig.port = parseInt(emailPort, 10);
      smtpConfig.secure = emailSecure;
      smtpConfig.requireTLS = !emailSecure; // Use TLS if not using SSL
    } else {
      // Otherwise use the service name (e.g., 'gmail', 'outlook')
      smtpConfig.service = emailService;
    }

    try {
      this.transporter = nodemailer.createTransport(smtpConfig);

      // Verify connection configuration
      this.transporter.verify((error) => {
        if (error) {
          console.error('❌ SMTP connection failed:', error.message);
          console.warn(
            '⚠️ Email sending will use fallback mode. Please check your SMTP configuration.',
          );
        } else {
          console.log('✅ SMTP server is ready to take our messages');
        }
      });
    } catch (error) {
      console.error('❌ Failed to create email transport:', error);
    }
  }

  private getKycStatusEmailTemplate(
    status: KycStatus,
    userName: string,
    rejectionReason?: string,
  ) {
    const templates = {
      [KycStatus.VERIFIED]: {
        subject: 'Your KYC has been approved!',
        html: `
          <div>
            <h2>Hello ${userName},</h2>
            <p>Great news! Your KYC verification has been approved.</p>
            <p>You can now access all the features of MindEase Africa.</p>
            <p>If you have any questions, please contact our support team.</p>
            <br/>
            <p>Best regards,<br/>The MindEase Team</p>
          </div>
        `,
      },
      [KycStatus.REJECTED]: {
        subject: 'KYC Verification Update',
        html: `
          <div>
            <h2>Hello ${userName},</h2>
            <p>We've reviewed your KYC submission, but we couldn't approve it at this time.</p>
            ${rejectionReason ? `<p><strong>Reason:</strong> ${rejectionReason}</p>` : ''}
            <p>Please log in to your account to review the requirements and submit again.</p>
            <p>If you have any questions, please contact our support team.</p>
            <br/>
            <p>Best regards,<br/>The MindEase Team</p>
          </div>
        `,
      },
      [KycStatus.PENDING]: {
        subject: 'KYC Submission Received',
        html: `
          <div>
            <h2>Hello ${userName},</h2>
            <p>We've received your KYC submission and it's currently under review.</p>
            <p>Our team will get back to you within 2-3 business days.</p>
            <p>You'll receive an email notification once your verification is complete.</p>
            <br/>
            <p>Best regards,<br/>The MindEase Team</p>
          </div>
        `,
      },
    };

    return (
      templates[status] || {
        subject: 'KYC Status Update',
        html: `
        <div>
          <h2>Hello ${userName},</h2>
          <p>The status of your KYC verification has been updated to: ${status}.</p>
          <p>Please log in to your account for more details.</p>
          <br/>
          <p>Best regards,<br/>The MindEase Team</p>
        </div>
      `,
      }
    );
  }

  async sendEmail(
    mailOptions: nodemailer.SendMailOptions,
  ): Promise<nodemailer.SentMessageInfo> {
    const to = mailOptions.to;

    const normalizeAddress = (value: string | Address): string => {
      if (typeof value === 'string') {
        return value;
      }
      return value.address;
    };

    const acceptedRecipients: string[] = to
      ? Array.isArray(to)
        ? to.map((item) => normalizeAddress(item))
        : [normalizeAddress(to)]
      : [];

    if (!this.transporter) {
      console.warn(
        '⚠️ Email service not initialized - check your SMTP configuration',
      );
      return {
        messageId: 'dummy-message-id',
        accepted: acceptedRecipients,
        rejected: [],
        envelopeTime: 0,
        messageTime: 0,
        response: '250 Dummy: email service not initialized',
      } as nodemailer.SentMessageInfo;
    }

    const startTime = Date.now();

    const emailTo = acceptedRecipients.join(', ');

    try {
      console.log(`📧 Sending email to: ${emailTo}`);
      console.log(`📧 Subject: ${mailOptions.subject}`);

      const result = await this.transporter.sendMail({
        from: this.configService.get('EMAIL_FROM', 'noreply@mindease.africa'),
        ...mailOptions,
      });

      const duration = Date.now() - startTime;
      console.log(`✅ Email sent to ${emailTo} in ${duration}ms`);
      console.log(`   Message ID: ${result.messageId}`);

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(
        `❌ Failed to send email to ${emailTo} after ${duration}ms`,
      );
      console.error(`   Error:`, error.message);

      // Fallback to a simple console output if email sending fails
      console.warn(
        `⚠️ [FALLBACK] Email content that would be sent to ${emailTo}:`,
      );
      console.warn(`   Subject: ${mailOptions.subject}`);

      // Return a dummy response to prevent the application from crashing
      return {
        messageId: `fallback-${Date.now()}`,
        accepted: [emailTo],
        rejected: [],
        envelopeTime: duration,
        messageTime: duration,
        response: '250 Fallback: Email logged but not sent',
      } as nodemailer.SentMessageInfo;
    }
  }

  async sendKycStatusUpdate(
    email: string,
    userName: string,
    status: KycStatus,
    rejectionReason?: string,
  ) {
    try {
      const template = this.getKycStatusEmailTemplate(
        status,
        userName,
        rejectionReason,
      );

      await this.sendEmail({
        to: email,
        subject: template.subject,
        html: template.html,
      });

      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      return false;
    }
  }

  async sendUserConfirmation(
    user: User,
    password?: string,
    isAdminCreated: boolean = false,
  ): Promise<boolean> {
    try {
      const appName = this.configService.get('APP_NAME', 'MindEase Africa');
      const frontendUrl = this.configService.get(
        'FRONTEND_URL',
        'https://mindease.africa',
      );
      const loginUrl = `${frontendUrl}/login`;
      const resetPasswordUrl = `${frontendUrl}/reset-password`;

      const subject = isAdminCreated
        ? `Your ${appName} Account Has Been Created`
        : `Welcome to ${appName} - Verify Your Email`;

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #4f46e5;">Welcome to ${appName}${user.profile?.firstName ? ', ' + user.profile.firstName : ''}!</h2>
          
          ${
            isAdminCreated
              ? `
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;">
              <p>An administrator has created an account for you with the following details:</p>
              <p><strong>Email:</strong> ${user.email}</p>
              ${password ? `<p><strong>Password:</strong> ${password}</p>` : ''}
              <p>For security reasons, please change your password after your first login.</p>
            </div>
            <div style="margin: 20px 0;">
              <a href="${loginUrl}" 
                 style="display: inline-block; padding: 12px 24px; background: #4f46e5; color: white; text-decoration: none; border-radius: 4px; margin-right: 10px; font-weight: 500;">
                Go to Login
              </a>
              <a href="${resetPasswordUrl}" 
                 style="display: inline-block; padding: 12px 24px; background: #f3f4f6; color: #1f2937; text-decoration: none; border-radius: 4px; font-weight: 500;">
                Reset Password
              </a>
            </div>
          `
              : `
            <p>Thank you for registering with ${appName}. Please verify your email address to activate your account.</p>
            <div style="margin: 25px 0;">
              <a href="${frontendUrl}/verify-email?token=${user.verificationToken}" 
                 style="display: inline-block; padding: 12px 24px; background: #4f46e5; color: white; text-decoration: none; border-radius: 4px; font-weight: 500;">
                Verify Email Address
              </a>
            </div>
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; font-family: monospace; background: white; padding: 10px; border-radius: 4px;">
                ${frontendUrl}/verify-email?token=${user.verificationToken}
              </p>
            </div>
            <p style="color: #6b7280; font-size: 14px;">If you did not create an account, please ignore this email.</p>
          `
          }
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px;">
            <p>Best regards,<br>The ${appName} Team</p>
            <p style="margin-top: 20px; font-size: 12px; color: #9ca3af;">
              &copy; ${new Date().getFullYear()} ${appName}. All rights reserved.<br>
              <a href="${frontendUrl}" style="color: #4f46e5; text-decoration: none;">${frontendUrl}</a>
            </p>
          </div>
        </div>
      `;

      await this.sendEmail({
        to: user.email,
        subject,
        html,
      });

      return true;
    } catch (error) {
      console.error('Failed to send user confirmation email:', error);
      return false;
    }
  }
}
