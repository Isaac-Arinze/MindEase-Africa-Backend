import { baseEmailTemplate, baseEmailTemplatePlainText } from './base.template';

export const verificationEmailTemplate = (
  recipientName: string,
  verificationUrl: string,
): { html: string; text: string } => {
  const content = `
    <p style="font-size: 16px; color: #475569;">
      Thank you for joining MindEase Africa! We're excited to have you as part of our community dedicated to mental health and wellness.
    </p>

    <p style="font-size: 16px; color: #475569;">
      To get started and access all features of your account, please verify your email address by clicking the button below:
    </p>

    <div style="background-color: #f1f5f9; padding: 20px; border-radius: 8px; margin: 25px 0;">
      <p style="margin: 0; color: #64748b; font-size: 14px;">
        ⏰ <strong>Important:</strong> This verification link will expire in 24 hours for security purposes.
      </p>
    </div>

    <p style="font-size: 14px; color: #64748b;">
      If you didn't create an account with MindEase Africa, you can safely ignore this email.
    </p>
  `;

  const footerText = `
    <div style="background-color: #fef3c7; padding: 15px; border-radius: 6px; border-left: 4px solid #f59e0b; margin-top: 25px;">
      <p style="margin: 0; color: #92400e; font-size: 13px;">
        <strong>🔒 Security Tip:</strong> Never share your verification link with anyone. MindEase Africa will never ask for your password via email.
      </p>
    </div>
  `;

  const html = baseEmailTemplate({
    recipientName,
    content,
    ctaText: 'Verify Email Address',
    ctaUrl: verificationUrl,
    footerText,
  });

  const plainTextContent = `
Thank you for joining MindEase Africa! We're excited to have you as part of our community dedicated to mental health and wellness.

To get started and access all features of your account, please verify your email address by clicking the link below.

IMPORTANT: This verification link will expire in 24 hours for security purposes.

If you didn't create an account with MindEase Africa, you can safely ignore this email.

Security Tip: Never share your verification link with anyone. MindEase Africa will never ask for your password via email.
  `;

  const text = baseEmailTemplatePlainText({
    recipientName,
    content: plainTextContent,
    ctaUrl: verificationUrl,
  });

  return { html, text };
};
