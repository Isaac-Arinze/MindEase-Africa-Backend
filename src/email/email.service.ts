import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { KycStatus } from '../auth/enums/kyc-status.enum';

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
}
