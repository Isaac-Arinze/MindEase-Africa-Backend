import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { KycStatus } from '../auth/enums/kyc-status.enum';
import { User } from '../users/entities/user.entity';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail', // or your email service
      auth: {
        user: this.configService.get('EMAIL_USER'),
        pass: this.configService.get('EMAIL_PASSWORD'),
      },
    });
  }

  private getKycStatusEmailTemplate(status: KycStatus, userName: string, rejectionReason?: string) {
    const baseUrl = this.configService.get('FRONTEND_URL');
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

    return templates[status] || {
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
    };
  }

  async sendKycStatusUpdate(email: string, userName: string, status: KycStatus, rejectionReason?: string) {
    try {
      const template = this.getKycStatusEmailTemplate(status, userName, rejectionReason);
      
      await this.transporter.sendMail({
        from: `"MindEase Africa" <${this.configService.get('EMAIL_FROM')}>`,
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

  async sendUserConfirmation(user: User, password: string, isAdminCreated: boolean = false) {
    try {
      const appName = 'MindEase Africa';
      const loginUrl = `${this.configService.get('FRONTEND_URL')}/login`;
      const resetPasswordUrl = `${this.configService.get('FRONTEND_URL')}/reset-password`;
      
      const subject = isAdminCreated 
        ? 'Your MindEase Africa Account Has Been Created' 
        : 'Welcome to MindEase Africa - Verify Your Email';
      
      const welcomeMessage = isAdminCreated
        ? `<p>An administrator has created an account for you on MindEase Africa with the following credentials:</p>
           <p><strong>Email:</strong> ${user.email}<br>
           <strong>Password:</strong> ${password}</p>
           <p>For security reasons, we recommend changing your password after first login.</p>`
        : '<p>Thank you for registering with MindEase Africa! Please verify your email address by clicking the button below:</p>';
      
      const actionButton = isAdminCreated
        ? `<a href="${loginUrl}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0;">
             Login to Your Account
           </a>`
        : `<a href="${loginUrl}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0;">
             Verify Email Address
           </a>`;
      
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-bottom: 1px solid #e9ecef;">
            <h1 style="color: #333;">${appName}</h1>
          </div>
          <div style="padding: 20px; background-color: #ffffff;">
            <h2>Hello ${user.username || 'there'},</h2>
            ${welcomeMessage}
            <div style="text-align: center; margin: 25px 0;">
              ${actionButton}
            </div>
            ${isAdminCreated ? '' : 
              `<p>Or copy and paste this link into your browser:<br>
              <a href="${loginUrl}">${loginUrl}</a></p>`
            }
            <p>If you did not create an account, please ignore this email or contact support if you have any questions.</p>
            <p>Best regards,<br>The ${appName} Team</p>
          </div>
          <div style="background-color: #f8f9fa; padding: 10px; text-align: center; font-size: 12px; color: #6c757d; border-top: 1px solid #e9ecef;">
            <p>© ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
          </div>
        </div>
      `;
      
      await this.transporter.sendMail({
        from: `"${appName}" <${this.configService.get('EMAIL_FROM')}>`,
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
