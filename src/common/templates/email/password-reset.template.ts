import { baseEmailTemplate, baseEmailTemplatePlainText } from './base.template';

export const passwordResetEmailTemplate = (
  recipientName: string,
  resetUrl: string,
): { html: string; text: string } => {
  const content = `
    <p style="font-size: 16px; color: #475569;">
      We received a request to reset the password for your MindEase Africa account.
    </p>

    <p style="font-size: 16px; color: #475569;">
      If you made this request, click the button below to create a new password:
    </p>

    <div style="background-color: #fee2e2; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #ef4444;">
      <p style="margin: 0; color: #991b1b; font-size: 14px;">
        ⏰ <strong>Time Sensitive:</strong> This password reset link will expire in 1 hour.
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
      <li>Enabling two-factor authentication (coming soon!)</li>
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
    ctaText: 'Reset My Password',
    ctaUrl: resetUrl,
    footerText,
  });

  const plainTextContent = `
We received a request to reset the password for your MindEase Africa account.

If you made this request, click the link below to create a new password.

TIME SENSITIVE: This password reset link will expire in 1 hour.

If you didn't request a password reset, please ignore this email. Your password will remain unchanged.

For security reasons, we recommend:
- Using a strong, unique password
- Not reusing passwords from other accounts
- Enabling two-factor authentication (coming soon!)

Security Alert: If you suspect unauthorized access to your account, please contact our support team immediately at support@mindease.africa
  `;

  const text = baseEmailTemplatePlainText({
    recipientName,
    content: plainTextContent,
    ctaUrl: resetUrl,
  });

  return { html, text };
};
