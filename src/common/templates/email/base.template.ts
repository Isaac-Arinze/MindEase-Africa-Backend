/**
 * Base Email Template
 * Provides consistent branding and structure for all emails
 */

export interface EmailTemplateData {
  recipientName?: string;
  content: string;
  ctaText?: string;
  ctaUrl?: string;
  footerText?: string;
}

export const baseEmailTemplate = (data: EmailTemplateData): string => {
  const { recipientName, content, ctaText, ctaUrl, footerText } = data;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>MindEase Africa</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #f4f7fa;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px 20px;
      text-align: center;
    }
    .logo {
      color: #ffffff;
      font-size: 28px;
      font-weight: bold;
      margin: 0;
      letter-spacing: 1px;
    }
    .tagline {
      color: #e0e7ff;
      font-size: 14px;
      margin: 8px 0 0 0;
    }
    .content {
      padding: 40px 30px;
      color: #333333;
      line-height: 1.6;
    }
    .greeting {
      font-size: 18px;
      font-weight: 600;
      color: #1a202c;
      margin-bottom: 20px;
    }
    .cta-button {
      display: inline-block;
      padding: 14px 32px;
      margin: 30px 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #ffffff !important;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      font-size: 16px;
      transition: transform 0.2s;
    }
    .cta-button:hover {
      transform: translateY(-2px);
    }
    .footer {
      background-color: #f8fafc;
      padding: 30px;
      text-align: center;
      border-top: 1px solid #e2e8f0;
    }
    .footer-text {
      color: #64748b;
      font-size: 13px;
      line-height: 1.5;
      margin: 0 0 15px 0;
    }
    .social-links {
      margin: 20px 0;
    }
    .social-links a {
      display: inline-block;
      margin: 0 8px;
      color: #667eea;
      text-decoration: none;
      font-size: 14px;
    }
    .divider {
      height: 1px;
      background-color: #e2e8f0;
      margin: 25px 0;
    }
    .help-text {
      color: #94a3b8;
      font-size: 12px;
      margin-top: 20px;
      line-height: 1.5;
    }
    @media only screen and (max-width: 600px) {
      .content {
        padding: 30px 20px;
      }
      .cta-button {
        display: block;
        text-align: center;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- Header -->
    <div class="header">
      <h1 class="logo">🧠 MindEase Africa</h1>
      <p class="tagline">Empowering Mental Health & Wellness</p>
    </div>

    <!-- Content -->
    <div class="content">
      ${recipientName ? `<p class="greeting">Hello ${recipientName},</p>` : '<p class="greeting">Hello,</p>'}
      
      ${content}

      ${
        ctaText && ctaUrl
          ? `
      <div style="text-align: center;">
        <a href="${ctaUrl}" class="cta-button">${ctaText}</a>
      </div>
      `
          : ''
      }

      ${footerText || ''}

      <div class="divider"></div>

      <p style="color: #64748b; font-size: 14px;">
        Best regards,<br>
        <strong>The MindEase Africa Team</strong>
      </p>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p class="footer-text">
        <strong>MindEase Africa</strong><br>
        Empowering mental health and wellness across Africa
      </p>

      <div class="social-links">
        <a href="https://twitter.com/mindeaseafrica">Twitter</a> •
        <a href="https://facebook.com/mindeaseafrica">Facebook</a> •
        <a href="https://linkedin.com/company/mindease-africa">LinkedIn</a>
      </div>

      <p class="help-text">
        Need help? Contact us at <a href="mailto:support@mindease.africa" style="color: #667eea;">support@mindease.africa</a>
      </p>

      <p class="help-text">
        © ${new Date().getFullYear()} MindEase Africa. All rights reserved.<br>
        <a href="${process.env.FRONTEND_URL}/privacy" style="color: #94a3b8;">Privacy Policy</a> •
        <a href="${process.env.FRONTEND_URL}/terms" style="color: #94a3b8;">Terms of Service</a>
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
};

/**
 * Plain text version of base template
 */
export const baseEmailTemplatePlainText = (data: EmailTemplateData): string => {
  const { recipientName, content, ctaUrl, footerText } = data;

  return `
MindEase Africa - Empowering Mental Health & Wellness

${recipientName ? `Hello ${recipientName},` : 'Hello,'}

${content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ')}

${ctaUrl ? `\nClick here: ${ctaUrl}\n` : ''}

${footerText || ''}

Best regards,
The MindEase Africa Team

---
Need help? Contact us at support@mindease.africa
© ${new Date().getFullYear()} MindEase Africa. All rights reserved.
  `.trim();
};
