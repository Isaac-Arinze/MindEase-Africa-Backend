import { baseEmailTemplate, baseEmailTemplatePlainText } from './base.template';
import { UserRole } from '../../../users/entities/user.entity';

interface WelcomeEmailData {
  recipientName: string;
  role: UserRole;
  dashboardUrl: string;
}

export const welcomeEmailTemplate = (
  data: WelcomeEmailData,
): { html: string; text: string } => {
  const { recipientName, role, dashboardUrl } = data;

  // Role-specific content
  const roleContent = getRoleSpecificContent(role);

  const content = `
    <p style="font-size: 18px; color: #1e293b; font-weight: 600;">
      🎉 Welcome to MindEase Africa!
    </p>

    <p style="font-size: 16px; color: #475569;">
      Your email has been successfully verified and your account is now active. ${roleContent.greeting}
    </p>

    <div style="background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #22c55e;">
      <p style="margin: 0 0 10px 0; color: #166534; font-size: 15px; font-weight: 600;">
        ✨ ${roleContent.title}
      </p>
      ${roleContent.features}
    </div>

    <p style="font-size: 16px; color: #475569;">
      ${roleContent.nextSteps}
    </p>

    ${roleContent.additionalInfo || ''}
  `;

  const html = baseEmailTemplate({
    recipientName,
    content,
    ctaText: 'Go to Dashboard',
    ctaUrl: dashboardUrl,
  });

  const plainTextContent = `
🎉 Welcome to MindEase Africa!

Your email has been successfully verified and your account is now active. ${roleContent.greeting}

${roleContent.title}
${roleContent.features.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ')}

${roleContent.nextSteps}

${roleContent.additionalInfo?.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ') || ''}
  `;

  const text = baseEmailTemplatePlainText({
    recipientName,
    content: plainTextContent,
    ctaUrl: dashboardUrl,
  });

  return { html, text };
};

function getRoleSpecificContent(role: UserRole) {
  switch (role) {
    case UserRole.USER:
      return {
        greeting:
          "We're here to support your mental health and wellness journey.",
        title: 'What You Can Do Now:',
        features: `
          <ul style="color: #166534; font-size: 14px; line-height: 1.8; margin: 10px 0 0 20px;">
            <li>Complete your profile to get personalized recommendations</li>
            <li>Browse our directory of licensed therapists</li>
            <li>Access mental health resources and articles</li>
            <li>Join support groups and community discussions</li>
            <li>Track your wellness journey with our tools</li>
          </ul>
        `,
        nextSteps:
          'Start by completing your profile to help us provide you with the best experience tailored to your needs.',
        additionalInfo: `
          <div style="background-color: #eff6ff; padding: 15px; border-radius: 6px; margin-top: 20px;">
            <p style="margin: 0; color: #1e40af; font-size: 14px;">
              💡 <strong>Pro Tip:</strong> Set up your wellness goals in your dashboard to track your progress and stay motivated!
            </p>
          </div>
        `,
      };

    case UserRole.THERAPIST:
      return {
        greeting:
          "We're excited to have you join our network of mental health professionals.",
        title: 'Your Professional Dashboard Awaits:',
        features: `
          <ul style="color: #166534; font-size: 14px; line-height: 1.8; margin: 10px 0 0 20px;">
            <li>Complete your professional profile and credentials</li>
            <li>Set your availability and consultation fees</li>
            <li>Manage client appointments and sessions</li>
            <li>Access secure messaging with clients</li>
            <li>Track your practice analytics and insights</li>
            <li>Join our professional community and resources</li>
          </ul>
        `,
        nextSteps:
          'Please complete your professional profile including your license verification. Our team will review your credentials within 24-48 hours.',
        additionalInfo: `
          <div style="background-color: #fef3c7; padding: 15px; border-radius: 6px; margin-top: 20px;">
            <p style="margin: 0; color: #92400e; font-size: 14px;">
              📋 <strong>Next Step:</strong> Upload your professional license and credentials for verification. This helps us maintain the highest standards of care for our community.
            </p>
          </div>
        `,
      };

    case UserRole.CAREGIVER:
      return {
        greeting: "We're here to support you in your caregiving journey.",
        title: 'Resources for Caregivers:',
        features: `
          <ul style="color: #166534; font-size: 14px; line-height: 1.8; margin: 10px 0 0 20px;">
            <li>Connect with specialized therapists for children</li>
            <li>Access caregiver support groups and forums</li>
            <li>Find resources for specific conditions and challenges</li>
            <li>Track your child's progress and milestones</li>
            <li>Schedule appointments and manage care plans</li>
            <li>Connect with other parents and caregivers</li>
          </ul>
        `,
        nextSteps:
          'Complete your profile with information about your child(ren) to get personalized recommendations and connect with the right support.',
        additionalInfo: `
          <div style="background-color: #fce7f3; padding: 15px; border-radius: 6px; margin-top: 20px;">
            <p style="margin: 0; color: #831843; font-size: 14px;">
              🤝 <strong>Community Support:</strong> Join our caregiver support groups to connect with others who understand your journey. You're not alone!
            </p>
          </div>
        `,
      };

    case UserRole.NGO:
      return {
        greeting:
          "We're thrilled to partner with your organization in advancing mental health across Africa.",
        title: 'Organization Dashboard Features:',
        features: `
          <ul style="color: #166534; font-size: 14px; line-height: 1.8; margin: 10px 0 0 20px;">
            <li>Manage your organization's profile and programs</li>
            <li>Coordinate volunteers and staff members</li>
            <li>Track campaign metrics and impact</li>
            <li>Access resources and training materials</li>
            <li>Collaborate with other organizations</li>
            <li>Publish events and initiatives</li>
          </ul>
        `,
        nextSteps:
          'Set up your organization profile and add team members to start coordinating your mental health initiatives.',
        additionalInfo: `
          <div style="background-color: #f0f9ff; padding: 15px; border-radius: 6px; margin-top: 20px;">
            <p style="margin: 0; color: #075985; font-size: 14px;">
              🌍 <strong>Partnership Opportunities:</strong> Explore collaboration opportunities with other NGOs and access our network of mental health professionals.
            </p>
          </div>
        `,
      };

    default:
      return {
        greeting: "We're glad to have you with us.",
        title: 'Get Started:',
        features: `
          <ul style="color: #166534; font-size: 14px; line-height: 1.8; margin: 10px 0 0 20px;">
            <li>Complete your profile</li>
            <li>Explore available resources</li>
            <li>Connect with the community</li>
          </ul>
        `,
        nextSteps: 'Visit your dashboard to get started.',
      };
  }
}
