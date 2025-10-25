/**
 * Email Testing Script
 * Run this script to test email sending functionality
 * 
 * Usage: npx ts-node scripts/test-email.ts
 */

import { ConfigService } from '@nestjs/config';
import { EmailService } from '../src/common/services/email.service';
import { UserRole } from '../src/users/entities/user.entity';

// Mock ConfigService for testing
class MockConfigService {
  private config = {
    SMTP_HOST: 'smtp-relay.brevo.com',
    SMTP_PORT: 587,
    SMTP_SECURE: false,
    SMTP_USER: '99ef2e001@smtp-brevo.com',
    SMTP_PASSWORD: 'xsmtpsib-d92877fe9a87ba66df9cb0f2fb8245a177e3db38e5dfb58f32c84b6812da117f-L4p2FJschFUF2Vw1',
    MAIL_FROM: 'noreply@mindease.africa',
    MAIL_FROM_NAME: 'MindEase Africa',
    FRONTEND_URL: 'http://localhost:3001',
    ENABLE_EMAIL_LOGGING: true,
  };

  get<T>(key: string): T {
    return this.config[key] as T;
  }
}

async function testEmailService() {
  console.log('🧪 Testing MindEase Email Service\n');
  console.log('=' .repeat(50));

  const configService = new MockConfigService() as any;
  const emailService = new EmailService(configService);

  // Wait for connection verification
  await new Promise(resolve => setTimeout(resolve, 2000));

  const testEmail = process.argv[2] || 'test@example.com';
  console.log(`\n📧 Test email will be sent to: ${testEmail}\n`);

  // Test 1: Verification Email
  console.log('Test 1: Sending Verification Email...');
  try {
    const result = await emailService.sendVerificationEmail(
      testEmail,
      'test-verification-token-12345',
      'John Doe'
    );
    console.log(result.success ? '✅ Success' : '❌ Failed:', result);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Wait between emails
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 2: Password Reset Email
  console.log('\nTest 2: Sending Password Reset Email...');
  try {
    const result = await emailService.sendPasswordResetEmail(
      testEmail,
      'test-reset-token-67890',
      'Jane Smith'
    );
    console.log(result.success ? '✅ Success' : '❌ Failed:', result);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Wait between emails
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 3: Welcome Email (Individual)
  console.log('\nTest 3: Sending Welcome Email (Individual)...');
  try {
    const result = await emailService.sendWelcomeEmail(
      testEmail,
      'Alex Johnson',
      UserRole.USER
    );
    console.log(result.success ? '✅ Success' : '❌ Failed:', result);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Wait between emails
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 4: Welcome Email (Therapist)
  console.log('\nTest 4: Sending Welcome Email (Therapist)...');
  try {
    const result = await emailService.sendWelcomeEmail(
      testEmail,
      'Dr. Sarah Williams',
      UserRole.THERAPIST
    );
    console.log(result.success ? '✅ Success' : '❌ Failed:', result);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Wait between emails
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 5: Security Alert
  console.log('\nTest 5: Sending Security Alert...');
  try {
    const result = await emailService.sendSecurityAlert(
      testEmail,
      'Test User',
      'New Login Detected',
      'A new login was detected from Lagos, Nigeria at 2:30 PM.'
    );
    console.log(result.success ? '✅ Success' : '❌ Failed:', result);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  console.log('\n' + '='.repeat(50));
  console.log('\n✅ Email testing complete!');
  console.log(`\n📬 Check your inbox at: ${testEmail}`);
  console.log('\n💡 Tips:');
  console.log('   - Check spam/junk folder if emails not in inbox');
  console.log('   - Verify Brevo dashboard for delivery status');
  console.log('   - Check application logs for detailed information\n');

  process.exit(0);
}

// Run tests
testEmailService().catch(error => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});
