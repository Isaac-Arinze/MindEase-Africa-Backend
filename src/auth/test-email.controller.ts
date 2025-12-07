import { Controller, Get, Logger, Query } from '@nestjs/common';
import { EmailService } from '../common/services/email.service';
import { ConfigService } from '@nestjs/config';

@Controller('test')
export class TestEmailController {
  private readonly logger = new Logger(TestEmailController.name);

  constructor(
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
  ) {}

  @Get('email')
  async testEmail(@Query('email') email: string) {
    // Default to admin email if none provided
    const testEmail = email || 'admin@mindease.com';
    const environment = this.configService.get<string>(
      'NODE_ENV',
      'development',
    );

    try {
      // Test basic email
      const result = await this.emailService.sendEmail({
        to: testEmail,
        subject: '📧 Test Email from MindEase API',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #1a365d;">MindEase API Test Email</h2>
            <p>Hello,</p>
            <p>This is a test email sent from the MindEase API.</p>
            <p><strong>Environment:</strong> ${environment}</p>
            <p><strong>Time:</strong> ${new Date().toISOString()}</p>
            <p>If you received this email, the email service is working correctly.</p>
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #718096;">
              <p>This is an automated message. Please do not reply to this email.</p>
            </div>
          </div>
        `,
      });

      return {
        success: true,
        message: 'Test email sent successfully',
        data: {
          to: testEmail,
          messageId: result.messageId,
          environment,
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      this.logger.error('Failed to send test email', error);
      return {
        success: false,
        message: 'Failed to send test email',
        error: error.message,
        environment,
        timestamp: new Date().toISOString(),
      };
    }
  }
}
