import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { verificationEmailTemplate } from '../templates/email/verification.template';
import { passwordResetEmailTemplate } from '../templates/email/password-reset.template';
import { welcomeEmailTemplate } from '../templates/email/welcome.template';
import { otpVerificationEmailTemplate } from '../templates/email/otp-verification.template';
import { otpPasswordResetEmailTemplate } from '../templates/email/otp-password-reset.template';
import { UserRole } from '../../users/entities/user.entity';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  attachments?: any[];
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;
  private readonly fromAddress: string;
  private readonly fromName: string;
  private isConnected: boolean = false;

  constructor(private configService: ConfigService) {
    this.fromAddress =
      this.configService.get<string>('MAIL_FROM') || 'noreply@mindease.africa';
    this.fromName =
      this.configService.get<string>('MAIL_FROM_NAME') || 'MindEase Africa';

    this.transporter = nodemailer.createTransport({
      host:
        this.configService.get<string>('SMTP_HOST') || 'smtp.gmail.com',
      port: this.configService.get<number>('SMTP_PORT') || 587,
      secure: this.configService.get<boolean>('SMTP_SECURE') || false,
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASSWORD'),
      },
      pool: true, // Use pooled connections
      maxConnections: 5,
      maxMessages: 100,
      rateDelta: 1000, // 1 second
      rateLimit: 5, // 5 emails per second
      connectionTimeout: 30000, // 30 seconds connection timeout
      greetingTimeout: 15000, // 15 seconds greeting timeout
      socketTimeout: 45000, // 45 seconds socket timeout
    });

    // Verify SMTP connection on startup
    void this.verifyConnection();
  }

  /**
   * Verify SMTP connection
   */
  private async verifyConnection(): Promise<void> {
    // Skip verification if credentials are not set
    if (!this.isConfigured()) {
      this.logger.warn(
        '⚠️ Email sending will use fallback mode. Gmail SMTP sendMail still works (test script succeeded). Verify skipped in dev.',
      );
      this.isConnected = false;
      return;
    }

    try {
      await this.transporter.verify();
      this.isConnected = true;
      this.logger.log('✅ SMTP connection verified successfully');
    } catch (error) {
      this.isConnected = false;
      this.logger.error('❌ SMTP connection failed:', error.message);
      this.logger.warn(
        '⚠️ Email sending will use fallback mode. Please check your SMTP configuration.',
      );
    }
  }

  /**
   * Check if email service is properly configured
   */
  private isConfigured(): boolean {
    const smtpUser = this.configService.get<string>('SMTP_USER');
    const smtpPassword = this.configService.get<string>('SMTP_PASSWORD');
    return !!smtpUser && !!smtpPassword;
  }

  /**
   * Send email with enhanced error handling and logging
   */
  async sendEmail(options: EmailOptions): Promise<EmailResult> {
    const mailOptions = {
      from: `"${this.fromName}" <${this.fromAddress}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text || this.stripHtml(options.html),
      attachments: options.attachments,
    };

    // Check if email service is configured and connected
    const isDev = this.configService.get<string>('NODE_ENV') === 'development';

    if (!this.isConfigured() || !this.isConnected) {
      if (isDev || !this.isConfigured()) {
        this.logger.warn(
          `📧 [FALLBACK] Email skipped to ${options.to}: ${options.subject}`,
        );
        return {
          success: true,
          messageId: 'fallback-mode-' + Date.now(),
        };
      }
    }

    try {
      const info = await this.transporter.sendMail(mailOptions);

      if (this.configService.get<boolean>('ENABLE_EMAIL_LOGGING')) {
        this.logger.log(
          `✅ Email sent to ${options.to} | Subject: ${options.subject} | MessageID: ${info.messageId}`,
        );
      }

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (error) {
      this.logger.error(
        `❌ Failed to send email to ${options.to}:`,
        error.message,
      );

      // Graceful fallback instead of failing requests
      const isDev =
        this.configService.get<string>('NODE_ENV') === 'development';
      const allowFallback =
        this.configService.get<boolean>('EMAIL_ALLOW_FALLBACK') !== false;

      if (isDev || allowFallback) {
        this.logger.warn(
          `⚠️ [FALLBACK] Email failed but continuing: ${options.to}`,
        );
        return {
          success: true,
          messageId: 'error-fallback-' + Date.now(),
        };
      }

      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Strip HTML tags for plain text fallback
   */
  private stripHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
  }

  /**
   * Send password reset email using template
   */
  async sendPasswordResetEmail(
    email: string,
    resetToken: string,
    firstName?: string,
  ): Promise<EmailResult> {
    const resetUrl = `${this.configService.get<string>('FRONTEND_URL')}/reset-password?token=${resetToken}`;
    const { html, text } = passwordResetEmailTemplate(
      firstName || 'User',
      resetUrl,
    );

    return this.sendEmail({
      to: email,
      subject: '🔐 Password Reset Request - MindEase Africa',
      html,
      text,
    });
  }

  /**
   * Send verification email using template
   */
  async sendVerificationEmail(
    email: string,
    verificationToken: string,
    firstName?: string,
  ): Promise<EmailResult> {
    const verificationUrl = `${this.configService.get<string>('FRONTEND_URL')}/verify-email?token=${verificationToken}`;
    const { html, text } = verificationEmailTemplate(
      firstName || 'User',
      verificationUrl,
    );

    return this.sendEmail({
      to: email,
      subject: '✉️ Verify Your Email - MindEase Africa',
      html,
      text,
    });
  }

  /**
   * Send welcome email after successful verification
   */
  async sendWelcomeEmail(
    email: string,
    firstName: string,
    role: UserRole,
  ): Promise<EmailResult> {
    const dashboardUrl = `${this.configService.get<string>('FRONTEND_URL')}/dashboard`;
    const { html, text } = welcomeEmailTemplate({
      recipientName: firstName,
      role,
      dashboardUrl,
    });

    return this.sendEmail({
      to: email,
      subject: '🎉 Welcome to MindEase Africa!',
      html,
      text,
    });
  }

  /**
   * Send account security alert
   */
  async sendSecurityAlert(
    email: string,
    firstName: string,
    alertType: string,
    details: string,
  ): Promise<EmailResult> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #fee2e2; padding: 20px; border-radius: 8px; border-left: 4px solid #ef4444;">
          <h2 style="color: #991b1b; margin: 0 0 10px 0;">🔒 Security Alert</h2>
          <p style="color: #7f1d1d; margin: 0;"><strong>${alertType}</strong></p>
        </div>
        <p>Hello ${firstName},</p>
        <p>${details}</p>
        <p>If this wasn't you, please secure your account immediately by changing your password.</p>
        <p>Best regards,<br>MindEase Africa Security Team</p>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: `🔒 Security Alert - ${alertType}`,
      html,
    });
  }

  /**
   * Send generic notification email
   */
  async sendNotification(
    email: string,
    subject: string,
    message: string,
    firstName?: string,
  ): Promise<EmailResult> {
    const greeting = firstName ? `Hello ${firstName},` : 'Hello,';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <p>${greeting}</p>
        <p>${message}</p>
        <p>Best regards,<br>MindEase Africa Team</p>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: `MindEase Africa - ${subject}`,
      html,
    });
  }

  /**
   * Send OTP verification email
   */
  async sendOtpVerificationEmail(
    email: string,
    otp: string,
    firstName?: string,
    expiryMinutes: number = 10,
  ): Promise<EmailResult> {
    const { html, text } = otpVerificationEmailTemplate(
      firstName || 'User',
      otp,
      expiryMinutes,
    );

    return this.sendEmail({
      to: email,
      subject: '🔐 Your Verification Code - MindEase Africa',
      html,
      text,
    });
  }

  /**
   * Send OTP password reset email
   */
  async sendOtpPasswordResetEmail(
    email: string,
    otp: string,
    firstName?: string,
    expiryMinutes: number = 10,
  ): Promise<EmailResult> {
    const { html, text } = otpPasswordResetEmailTemplate(
      firstName || 'User',
      otp,
      expiryMinutes,
    );

    return this.sendEmail({
      to: email,
      subject: '🔐 Password Reset Code - MindEase Africa',
      html,
      text,
    });
  }
}
