import sgMail from '@sendgrid/mail';

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

interface EmailTemplate {
  to: string;
  from: string;
  subject: string;
  html: string;
  text?: string;
}

interface NotificationData {
  recipientEmail: string;
  recipientName: string;
  type: 'interview_scheduled' | 'interview_reminder' | 'placement_confirmed' | 'message_received' | 'ownership_expiring';
  data: any;
}

// Email templates
const getEmailTemplate = (type: string, data: any): Partial<EmailTemplate> => {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  
  switch (type) {
    case 'interview_scheduled':
      return {
        subject: `Interview Scheduled: ${data.position}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #1e40af; color: white; padding: 20px; text-align: center;">
              <h1>Interview Scheduled</h1>
            </div>
            <div style="padding: 30px; background: #f8fafc;">
              <h2>Hello ${data.candidateName || data.recruiterName},</h2>
              <p>An interview has been scheduled for the <strong>${data.position}</strong> position.</p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3>Interview Details:</h3>
                <ul style="list-style: none; padding: 0;">
                  <li><strong>Position:</strong> ${data.position}</li>
                  <li><strong>Company:</strong> ${data.companyName}</li>
                  <li><strong>Date & Time:</strong> ${new Date(data.scheduledAt).toLocaleString()}</li>
                  <li><strong>Duration:</strong> ${data.duration} minutes</li>
                  <li><strong>Type:</strong> ${data.type}</li>
                  ${data.location ? `<li><strong>Location:</strong> ${data.location}</li>` : ''}
                  ${data.meetingLink ? `<li><strong>Meeting Link:</strong> <a href="${data.meetingLink}">Join Meeting</a></li>` : ''}
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${baseUrl}/recruiters-dashboard/interviews" 
                   style="background: #1e40af; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                  View Interview Details
                </a>
              </div>
              
              <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; color: #64748b;">
                Best regards,<br>
                The HireBlue Team
              </p>
            </div>
          </div>
        `
      };

    case 'interview_reminder':
      return {
        subject: `Interview Reminder: ${data.position} in 24 hours`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #f59e0b; color: white; padding: 20px; text-align: center;">
              <h1>Interview Reminder</h1>
            </div>
            <div style="padding: 30px; background: #f8fafc;">
              <h2>Hello ${data.candidateName || data.recruiterName},</h2>
              <p>This is a reminder that you have an interview scheduled for tomorrow.</p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3>Interview Details:</h3>
                <ul style="list-style: none; padding: 0;">
                  <li><strong>Position:</strong> ${data.position}</li>
                  <li><strong>Date & Time:</strong> ${new Date(data.scheduledAt).toLocaleString()}</li>
                  ${data.meetingLink ? `<li><strong>Meeting Link:</strong> <a href="${data.meetingLink}">Join Meeting</a></li>` : ''}
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${baseUrl}/recruiters-dashboard/interviews" 
                   style="background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                  View Interview Details
                </a>
              </div>
            </div>
          </div>
        `
      };

    case 'placement_confirmed':
      return {
        subject: `Placement Confirmed: ${data.candidateName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #059669; color: white; padding: 20px; text-align: center;">
              <h1>🎉 Placement Confirmed!</h1>
            </div>
            <div style="padding: 30px; background: #f8fafc;">
              <h2>Congratulations!</h2>
              <p><strong>${data.candidateName}</strong> has accepted the offer for the <strong>${data.position}</strong> position.</p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3>Placement Details:</h3>
                <ul style="list-style: none; padding: 0;">
                  <li><strong>Candidate:</strong> ${data.candidateName}</li>
                  <li><strong>Position:</strong> ${data.position}</li>
                  <li><strong>Company:</strong> ${data.companyName}</li>
                  <li><strong>Start Date:</strong> ${new Date(data.startDate).toLocaleDateString()}</li>
                  <li><strong>Annual Compensation:</strong> $${data.annualCompensation?.toLocaleString()}</li>
                  <li><strong>Your Fee:</strong> $${data.feeAmount?.toLocaleString()}</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${baseUrl}/recruiters-dashboard/placements" 
                   style="background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                  View Placement Details
                </a>
              </div>
            </div>
          </div>
        `
      };

    case 'message_received':
      return {
        subject: `New Message: ${data.subject}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #3b82f6; color: white; padding: 20px; text-align: center;">
              <h1>New Message</h1>
            </div>
            <div style="padding: 30px; background: #f8fafc;">
              <h2>Hello ${data.recipientName},</h2>
              <p>You have received a new message from <strong>${data.senderName}</strong>.</p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3>Subject: ${data.subject}</h3>
                <p style="margin: 10px 0; padding: 15px; background: #f1f5f9; border-radius: 4px;">
                  ${data.message.substring(0, 200)}${data.message.length > 200 ? '...' : ''}
                </p>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${baseUrl}/recruiters-dashboard/messages" 
                   style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                  Read Full Message
                </a>
              </div>
            </div>
          </div>
        `
      };

    case 'ownership_expiring':
      return {
        subject: `Ownership Expiring: ${data.candidateName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #dc2626; color: white; padding: 20px; text-align: center;">
              <h1>⚠️ Ownership Expiring</h1>
            </div>
            <div style="padding: 30px; background: #f8fafc;">
              <h2>Action Required</h2>
              <p>Your ownership of <strong>${data.candidateName}</strong> expires in <strong>${data.daysRemaining} days</strong>.</p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3>Candidate Details:</h3>
                <ul style="list-style: none; padding: 0;">
                  <li><strong>Candidate:</strong> ${data.candidateName}</li>
                  <li><strong>Company:</strong> ${data.companyName}</li>
                  <li><strong>Expiration Date:</strong> ${new Date(data.expirationDate).toLocaleDateString()}</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${baseUrl}/recruiters-dashboard/pipeline" 
                   style="background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                  View Pipeline
                </a>
              </div>
            </div>
          </div>
        `
      };

    default:
      return {
        subject: 'Notification from HireBlue',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="padding: 30px; background: #f8fafc;">
              <h2>Hello,</h2>
              <p>You have a new notification from HireBlue.</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${baseUrl}/recruiters-dashboard/dashboard" 
                   style="background: #1e40af; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                  View Dashboard
                </a>
              </div>
            </div>
          </div>
        `
      };
  }
};

export const sendNotificationEmail = async (notificationData: NotificationData): Promise<boolean> => {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.warn('SendGrid API key not configured');
      return false;
    }

    const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'noreply@hireblue.com';
    const template = getEmailTemplate(notificationData.type, notificationData.data);

    const msg: EmailTemplate = {
      to: notificationData.recipientEmail,
      from: fromEmail,
      subject: template.subject!,
      html: template.html!,
      text: template.text
    };

    await sgMail.send(msg);
    console.log(`Email sent successfully to ${notificationData.recipientEmail}`);
    return true;

  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
};

export const sendBulkEmails = async (emails: EmailTemplate[]): Promise<{ success: number; failed: number }> => {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.warn('SendGrid API key not configured');
      return { success: 0, failed: emails.length };
    }

    const results = await Promise.allSettled(
      emails.map(email => sgMail.send(email))
    );

    const success = results.filter(result => result.status === 'fulfilled').length;
    const failed = results.filter(result => result.status === 'rejected').length;

    console.log(`Bulk email results: ${success} sent, ${failed} failed`);
    return { success, failed };

  } catch (error) {
    console.error('Bulk email error:', error);
    return { success: 0, failed: emails.length };
  }
};

// Utility function to send interview reminders
export const sendInterviewReminders = async (interviews: any[]): Promise<void> => {
  const reminderEmails = interviews.map(interview => {
    const template = getEmailTemplate('interview_reminder', interview);
    return {
      to: interview.candidateEmail,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@hireblue.com',
      subject: template.subject!,
      html: template.html!
    };
  });

  await sendBulkEmails(reminderEmails);
};

// SendGridService wrapper for backward compatibility
export const SendGridService = {
  sendEmail: async (options: { 
    to: string; 
    subject: string; 
    html?: string; 
    text?: string;
    templateId?: string;
    dynamicTemplateData?: any;
  }) => {
    try {
      if (!process.env.SENDGRID_API_KEY) {
        console.warn('SendGrid API key not configured');
        return { success: false, error: 'SendGrid not configured' };
      }

      const msg: any = {
        to: options.to,
        from: process.env.SENDGRID_FROM_EMAIL || 'noreply@hireblue.com',
      };

      // Use template if provided, otherwise use subject/html/text
      if (options.templateId) {
        msg.templateId = options.templateId;
        if (options.dynamicTemplateData) {
          msg.dynamicTemplateData = options.dynamicTemplateData;
        }
      } else {
        msg.subject = options.subject;
        if (options.html) msg.html = options.html;
        if (options.text) msg.text = options.text;
      }

      const response = await sgMail.send(msg);
      console.log(`Email sent successfully to ${options.to}`);
      return { success: true, messageId: response[0].headers['x-message-id'] };

    } catch (error) {
      console.error('SendGrid email error:', error);
      return { success: false, error };
    }
  },

  sendWelcomeEmail: async (userEmail: string, userName: string, role: string) => {
    const welcomeContent = {
      subject: `Welcome to HireBlue, ${userName}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #1e40af; color: white; padding: 20px; text-align: center;">
            <h1>Welcome to HireBlue!</h1>
          </div>
          <div style="padding: 30px; background: #f8fafc;">
            <h2>Hello ${userName},</h2>
            <p>Thank you for joining HireBlue as a ${role}!</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>What's Next?</h3>
              <ul>
                ${role === 'candidate' ? `
                  <li>Complete your profile to stand out to recruiters</li>
                  <li>Upload your resume to get matched with jobs</li>
                  <li>Set job alerts for your preferred positions</li>
                ` : role === 'employer' ? `
                  <li>Post your first job opening</li>
                  <li>Browse our talent pool</li>
                  <li>Set up your company profile</li>
                ` : role === 'recruiter' ? `
                  <li>Explore our candidate database</li>
                  <li>Set up your recruiter profile</li>
                  <li>Connect with employers and candidates</li>
                ` : ''}
              </ul>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/dashboard" 
                 style="background: #1e40af; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                Go to Dashboard
              </a>
            </div>
            
            <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; color: #64748b;">
              If you have any questions, feel free to reach out to our support team.
              <br><br>
              Best regards,<br>
              The HireBlue Team
            </p>
          </div>
        </div>
      `
    };

    return SendGridService.sendEmail({
      to: userEmail,
      ...welcomeContent
    });
  },

  sendPasswordResetEmail: async (userEmail: string, resetLink: string) => {
    const resetContent = {
      subject: 'Reset Your HireBlue Password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #dc2626; color: white; padding: 20px; text-align: center;">
            <h1>Password Reset Request</h1>
          </div>
          <div style="padding: 30px; background: #f8fafc;">
            <h2>Hello,</h2>
            <p>We received a request to reset your password. Click the button below to set a new password:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetLink}" 
                 style="background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                Reset Password
              </a>
            </div>
            
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #3b82f6;">${resetLink}</p>
            
            <p style="margin-top: 20px; color: #64748b;">
              This link will expire in 1 hour for security reasons.
              <br><br>
              If you didn't request this password reset, please ignore this email.
            </p>
            
            <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; color: #64748b;">
              Best regards,<br>
              The HireBlue Team
            </p>
          </div>
        </div>
      `
    };

    return SendGridService.sendEmail({
      to: userEmail,
      ...resetContent
    });
  }
};