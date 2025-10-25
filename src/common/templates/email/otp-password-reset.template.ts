import { baseEmailTemplate, baseEmailTemplatePlainText } from './base.template';

export const otpPasswordResetEmailTemplate = (
  recipientName: string,
  otp: string,
  expiryMinutes: number = 10,
): { html: string; text: string } => {
  // Format OTP for better readability
  const formattedOtp = otp.match(/.{1,3}/g)?.join(' ') || otp;

  const content = `
    <p style="font-size: 16px; color: #475569;">
      We received a request to reset the password for your MindEase Africa account. Use the One-Time Password (OTP) below to proceed:
    </p>

    <div style="background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); padding: 30px; border-radius: 12px; margin: 30px 0; text-align: center; border: 2px solid #ef4444;">
      <p style="margin: 0 0 10px 0; color: #991b1b; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
        Password Reset Code
      </p>
      <p style="margin: 0; font-size: 42px; font-weight: bold; color: #7f1d1d; letter-spacing: 8px; font-family: 'Courier New', monospace;">
        ${formattedOtp}
      </p>
      <p style="margin: 10px 0 0 0; color: #64748b; font-size: 13px;">
        Valid for ${expiryMinutes} minutes
      </p>
    </div>

    <div style="background-color: #fee2e2; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #ef4444;">
      <p style="margin: 0; color: #991b1b; font-size: 14px;">
        ⏰ <strong>Time Sensitive:</strong> This OTP will expire in ${expiryMinutes} minutes.
      </p>
    </div>

    <p style="font-size: 14px; color: #64748b;">
      If you didn't request a password reset, please ignore this email. Your password will remain unchanged.
    </p>

    <p style="font-size: 14px; color: #64748b;">
      For security reasons, we recommend:
    </p>
    <ul style="color: #64748b; font-size: 14px; line-height: 1.8;">
      <li>Using a strong, unique password</li>
      <li>Not reusing passwords from other accounts</li>
      <li>Enabling two-factor authentication when available</li>
    </ul>
  `;

  const footerText = `
    <div style="background-color: #fef3c7; padding: 15px; border-radius: 6px; border-left: 4px solid #f59e0b; margin-top: 25px;">
      <p style="margin: 0; color: #92400e; font-size: 13px;">
        <strong>🔒 Security Alert:</strong> If you suspect unauthorized access to your account, please contact our support team immediately at <a href="mailto:support@mindease.africa" style="color: #92400e;">support@mindease.africa</a>
      </p>
    </div>
  `;

  const html = baseEmailTemplate({
    recipientName,
    content,
    footerText,
  });

  const plainTextContent = `
We received a request to reset the password for your MindEase Africa account. Use the One-Time Password (OTP) below to proceed:

PASSWORD RESET CODE: ${formattedOtp}

Valid for ${expiryMinutes} minutes

TIME SENSITIVE: This OTP will expire in ${expiryMinutes} minutes.

If you didn't request a password reset, please ignore this email. Your password will remain unchanged.

For security reasons, we recommend:
- Using a strong, unique password
- Not reusing passwords from other accounts
- Enabling two-factor authentication when available

Security Alert: If you suspect unauthorized access to your account, please contact our support team immediately at support@mindease.africa
  `;

  const text = baseEmailTemplatePlainText({
    recipientName,
    content: plainTextContent,
  });

  return { html, text };
};
