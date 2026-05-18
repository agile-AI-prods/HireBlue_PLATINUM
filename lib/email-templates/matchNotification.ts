/**
 * Email Template: Match Notification
 * Sent when a high-quality match is found for a candidate or employer
 */

export interface MatchNotificationData {
    recipientName: string;
    matchScore: number;
    candidateName?: string;
    jobTitle?: string;
    companyName?: string;
    trade: string;
    location: string;
    salaryRange?: string;
    matchUrl: string;
    dashboardUrl: string;
}

export function generateMatchNotificationHTML(data: MatchNotificationData): string {
    const isEmployerNotification = !!data.candidateName;
    const isCandidateNotification = !!data.jobTitle;

    const matchColor =
        data.matchScore >= 85 ? '#10b981' : // Green for excellent
            data.matchScore >= 70 ? '#3b82f6' : // Blue for good
                '#f59e0b'; // Orange for moderate

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Match Found!</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 0;">
        <table role="presentation" style="width: 600px; max-width: 100%; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 20px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                🎯 New Match Found!
              </h1>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <p style="margin: 0 0 20px; font-size: 16px; line-height: 1.5; color: #374151;">
                Hi ${data.recipientName},
              </p>

              <p style="margin: 0 0 30px; font-size: 16px; line-height: 1.5; color: #374151;">
                ${isEmployerNotification
            ? `We found an excellent candidate match for your open position!`
            : `We found a great job opportunity that matches your profile!`
        }
              </p>

              <!-- Match Score Badge -->
              <div style="text-align: center; margin: 30px 0;">
                <div style="display: inline-block; background-color: ${matchColor}; color: #ffffff; padding: 20px 40px; border-radius: 50px; font-size: 32px; font-weight: bold;">
                  ${data.matchScore}% Match
                </div>
                <p style="margin: 10px 0 0; font-size: 14px; color: #6b7280;">
                  ${data.matchScore >= 85 ? 'Excellent Match!' : data.matchScore >= 70 ? 'Good Match' : 'Moderate Match'}
                </p>
              </div>

              <!-- Match Details Card -->
              <div style="background-color: #f9fafb; border-radius: 8px; padding: 30px; margin: 30px 0;">
                ${isEmployerNotification ? `
                  <h2 style="margin: 0 0 20px; font-size: 20px; color: #111827;">
                    Candidate Profile
                  </h2>
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280; width: 30%;">Name:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 600;">${data.candidateName}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Trade:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 600;">${data.trade}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Location:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 600;">${data.location}</td>
                    </tr>
                    ${data.salaryRange ? `
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Salary Expectations:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 600;">${data.salaryRange}</td>
                    </tr>
                    ` : ''}
                  </table>
                ` : `
                  <h2 style="margin: 0 0 20px; font-size: 20px; color: #111827;">
                    Job Opportunity
                  </h2>
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280; width: 30%;">Position:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 600;">${data.jobTitle}</td>
                    </tr>
                    ${data.companyName ? `
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Company:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 600;">${data.companyName}</td>
                    </tr>
                    ` : ''}
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Trade:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 600;">${data.trade}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Location:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 600;">${data.location}</td>
                    </tr>
                    ${data.salaryRange ? `
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Salary Range:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; font-weight: 600;">${data.salaryRange}</td>
                    </tr>
                    ` : ''}
                  </table>
                `}
              </div>

              <!-- CTA Buttons -->
              <div style="text-align: center; margin: 40px 0 20px;">
                <a href="${data.matchUrl}" style="display: inline-block; background-color: #667eea; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 600; font-size: 16px; margin: 0 8px 16px;">
                  View Full Match Details
                </a>
                <br>
                <a href="${data.dashboardUrl}" style="display: inline-block; background-color: #ffffff; color: #667eea; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 600; font-size: 16px; border: 2px solid #667eea; margin: 0 8px;">
                  Go to Dashboard
                </a>
              </div>

              <!-- Why This Match Section -->
              <div style="margin: 30px 0; padding: 20px; background-color: #eff6ff; border-left: 4px solid #3b82f6; border-radius: 4px;">
                <h3 style="margin: 0 0 10px; font-size: 16px; color: #1e40af;">
                  💡 Why This Match?
                </h3>
                <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #1e40af;">
                  Our AI-powered matching algorithm analyzed 8 key factors including motivation alignment, 
                  skills match, location compatibility, and salary expectations to find this ${data.matchScore}% match for you.
                </p>
              </div>

              <p style="margin: 30px 0 0; font-size: 14px; line-height: 1.5; color: #6b7280;">
                Best regards,<br>
                <strong style="color: #111827;">The HireBlue Team</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 30px; text-align: center; background-color: #f9fafb; border-top: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
              <p style="margin: 0 0 10px; font-size: 12px; color: #6b7280;">
                You're receiving this email because you have match notifications enabled in your HireBlue account.
              </p>
              <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                <a href="${data.dashboardUrl}/settings" style="color: #667eea; text-decoration: none;">Manage notification preferences</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export function generateMatchNotificationText(data: MatchNotificationData): string {
    const isEmployerNotification = !!data.candidateName;

    return `
New Match Found!

Hi ${data.recipientName},

${isEmployerNotification
            ? `We found an excellent candidate match for your open position!`
            : `We found a great job opportunity that matches your profile!`
        }

MATCH SCORE: ${data.matchScore}%

${isEmployerNotification ? `
CANDIDATE PROFILE:
- Name: ${data.candidateName}
- Trade: ${data.trade}
- Location: ${data.location}
${data.salaryRange ? `- Salary Expectations: ${data.salaryRange}` : ''}
` : `
JOB OPPORTUNITY:
- Position: ${data.jobTitle}
${data.companyName ? `- Company: ${data.companyName}` : ''}
- Trade: ${data.trade}
- Location: ${data.location}
${data.salaryRange ? `- Salary Range: ${data.salaryRange}` : ''}
`}

View full match details: ${data.matchUrl}
Go to dashboard: ${data.dashboardUrl}

Why This Match?
Our AI-powered matching algorithm analyzed 8 key factors including motivation alignment, 
skills match, location compatibility, and salary expectations to find this ${data.matchScore}% match for you.

Best regards,
The HireBlue Team

---
Manage notification preferences: ${data.dashboardUrl}/settings
  `.trim();
}

