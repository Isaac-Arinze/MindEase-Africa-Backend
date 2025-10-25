import { baseEmailTemplate, baseEmailTemplatePlainText } from './base.template';

export const otpVerificationEmailTemplate = (
  recipientName: string,
  otp: string,
  expiryMinutes: number = 10,
): { html: string; text: string } => {
  // Format OTP for better readability (e.g., "123 456")
  const formattedOtp = otp.match(/.{1,3}/g)?.join(' ') || otp;

  const content = `
    <p style="font-size: 16px; color: #475569;">
      Thank you for joining MindEase Africa! To complete your registration and verify your email address, please use the One-Time Password (OTP) below:
    </p>

    <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); padding: 30px; border-radius: 12px; margin: 30px 0; text-align: center; border: 2px solid #0ea5e9;">
      <p style="margin: 0 0 10px 0; color: #0369a1; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
        Your Verification Code
      </p>
      <p style="margin: 0; font-size: 42px; font-weight: bold; color: #0c4a6e; letter-spacing: 8px; font-family: 'Courier New', monospace;">
        ${formattedOtp}
      </p>
      <p style="margin: 10px 0 0 0; color: #64748b; font-size: 13px;">
        Valid for ${expiryMinutes} minutes
      </p>
    </div>

    <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #f59e0b;">
      <p style="margin: 0; color: #92400e; font-size: 14px;">
        ⏰ <strong>Time Sensitive:</strong> This OTP will expire in ${expiryMinutes} minutes. Please enter it soon to verify your account.
      </p>
    </div>

    <p style="font-size: 14px; color: #64748b;">
      If you didn't create an account with MindEase Africa, you can safely ignore this email.
    </p>

    <div style="background-color: #f1f5f9; padding: 15px; border-radius: 6px; margin-top: 25px;">
      <p style="margin: 0; color: #475569; font-size: 13px;">
        <strong>💡 Pro Tip:</strong> Copy and paste the code if you're having trouble entering it manually.
      </p>
    </div>
  `;

  const footerText = `
    <div style="background-color: #fee2e2; padding: 15px; border-radius: 6px; border-left: 4px solid #ef4444; margin-top: 25px;">
      <p style="margin: 0; color: #991b1b; font-size: 13px;">
        <strong>🔒 Security Warning:</strong> Never share your OTP with anyone. MindEase Africa will never ask for your OTP via phone, email, or any other means.
      </p>
    </div>
  `;

  const html = baseEmailTemplate({
    recipientName,
    content,
    footerText,
  });

  const plainTextContent = `
Thank you for joining MindEase Africa! To complete your registration and verify your email address, please use the One-Time Password (OTP) below:

YOUR VERIFICATION CODE: ${formattedOtp}

Valid for ${expiryMinutes} minutes

TIME SENSITIVE: This OTP will expire in ${expiryMinutes} minutes. Please enter it soon to verify your account.

If you didn't create an account with MindEase Africa, you can safely ignore this email.

Pro Tip: Copy and paste the code if you're having trouble entering it manually.

Security Warning: Never share your OTP with anyone. MindEase Africa will never ask for your OTP via phone, email, or any other means.
  `;

  const text = baseEmailTemplatePlainText({
    recipientName,
    content: plainTextContent,
  });

  return { html, text };
};
