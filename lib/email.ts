import sgMail from '@sendgrid/mail';

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export interface RecruiterInviteEmailData {
  email: string;
  firstName?: string;
  inviteLink: string;
  territory?: string;
  commission?: number;
  expiresAt: Date;
}

export async function sendRecruiterInviteEmail(data: RecruiterInviteEmailData): Promise<boolean> {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.error('SendGrid API key not configured');
      return false;
    }

    const commissionPercentage = data.commission ? (data.commission * 100).toFixed(0) : '50';
    const expiryDate = data.expiresAt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const msg = {
      to: data.email,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL || 'noreply@hireblue.com',
        name: 'HireBlue Team'
      },
      subject: 'You\'re Invited to Join HireBlue as a Recruiter',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Recruiter Invitation - HireBlue</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #1e40af, #3b82f6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
            .button:hover { background: #2563eb; }
            .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
            .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo"><img src="images/HireBlue-banner-logo.png" alt="HireBlue"> HireBlue</div>
              <h1>You're Invited to Join Our Team!</h1>
            </div>
            
            <div class="content">
              <h2>Welcome to HireBlue!</h2>
              
              <p>You've been invited to join HireBlue as a professional recruiter. We're excited to have you on our team!</p>
              
              <div class="details">
                <h3>📋 Your Invitation Details:</h3>
                <ul>
                  <li><strong>Email:</strong> ${data.email}</li>
                  ${data.territory ? `<li><strong>Territory:</strong> ${data.territory}</li>` : ''}
                  <li><strong>Commission Rate:</strong> ${commissionPercentage}%</li>
                  <li><strong>Invite Expires:</strong> ${expiryDate}</li>
                </ul>
              </div>
              
              <p>To complete your registration and start recruiting with HireBlue, click the button below:</p>
              
              <div style="text-align: center;">
                <a href="${data.inviteLink}" class="button">Complete Registration</a>
              </div>
              
              <p><strong>What's Next?</strong></p>
              <ol>
                <li>Click the registration link above</li>
                <li>Complete your profile with your personal information</li>
                <li>Set up your password</li>
                <li>Start recruiting and earning commissions!</li>
              </ol>
              
              <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
              
              <div class="footer">
                <p>This invitation was sent by HireBlue LLC</p>
                <p>If you didn't expect this invitation, you can safely ignore this email.</p>
                <p><strong>Note:</strong> This invitation link will expire on ${expiryDate}.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        You're Invited to Join HireBlue as a Recruiter!
        
        Welcome to HireBlue! You've been invited to join our team as a professional recruiter.
        
        Your Invitation Details:
        - Email: ${data.email}
        ${data.territory ? `- Territory: ${data.territory}` : ''}
        - Commission Rate: ${commissionPercentage}%
        - Invite Expires: ${expiryDate}
        
        To complete your registration, visit: ${data.inviteLink}
        
        What's Next?
        1. Click the registration link above
        2. Complete your profile with your personal information
        3. Set up your password
        4. Start recruiting and earning commissions!
        
        If you have any questions, please contact our support team.
        
        This invitation was sent by HireBlue LLC
        If you didn't expect this invitation, you can safely ignore this email.
        Note: This invitation link will expire on ${expiryDate}.
      `
    };

    await sgMail.send(msg);
    console.log(`✅ Recruiter invite email sent successfully to ${data.email}`);
    return true;

  } catch (error) {
    console.error('❌ Error sending recruiter invite email:', error);
    return false;
  }
}

export async function sendWelcomeEmail(email: string, firstName: string, password: string): Promise<boolean> {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.error('SendGrid API key not configured');
      return false;
    }

    const msg = {
      to: email,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL || 'noreply@hireblue.com',
        name: 'HireBlue Team'
      },
      subject: 'Welcome to HireBlue - Your Account is Ready!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to HireBlue</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #1e40af, #3b82f6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
            .credentials { background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b; }
            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
            .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
                            <div class="logo"><img src="images/HireBlue-banner-logo.png" alt="HireBlue"> HireBlue</div>
              <h1>Welcome to the Team!</h1>
            </div>
            
            <div class="content">
              <h2>Hello ${firstName}!</h2>
              
              <p>Your recruiter account has been successfully created. You can now access your dashboard and start recruiting!</p>
              
              <div class="credentials">
                <h3>🔑 Your Login Credentials:</h3>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Password:</strong> ${password}</p>
                <p><em>Please change your password after your first login for security.</em></p>
              </div>
              
              <div style="text-align: center;">
                <a href="${process.env.NEXTAUTH_URL}/login" class="button">Login to Dashboard</a>
              </div>
              
              <p><strong>Getting Started:</strong></p>
              <ol>
                <li>Login with your credentials above</li>
                <li>Complete your profile</li>
                <li>Start recruiting and earning commissions</li>
                <li>Track your performance in the dashboard</li>
              </ol>
              
              <p>If you have any questions, please contact our support team.</p>
              
              <div class="footer">
                <p>Welcome to HireBlue LLC</p>
                <p>Happy Recruiting!</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Welcome to HireBlue!
        
        Hello ${firstName}!
        
        Your recruiter account has been successfully created. You can now access your dashboard and start recruiting!
        
        Your Login Credentials:
        - Email: ${email}
        - Password: ${password}
        
        Please change your password after your first login for security.
        
        Login here: ${process.env.NEXTAUTH_URL}/login
        
        Getting Started:
        1. Login with your credentials above
        2. Complete your profile
        3. Start recruiting and earning commissions
        4. Track your performance in the dashboard
        
        If you have any questions, please contact our support team.
        
        Welcome to HireBlue LLC
        Happy Recruiting!
      `
    };

    await sgMail.send(msg);
    console.log(`✅ Welcome email sent successfully to ${email}`);
    return true;

  } catch (error) {
    console.error('❌ Error sending welcome email:', error);
    return false;
  }
}

export async function sendAdminInviteEmail(email: string, name: string, inviteUrl: string) {
  try {
    const msg = {
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@hireblue.com',
      subject: 'Admin Invitation - HireBlue Platform',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <div class="logo"><img src="images/HireBlue-banner-logo.png" alt="HireBlue"> HireBlue</div>   
            <h1 style="color: white; margin: 0; font-size: 28px;">HireBlue Admin Invitation</h1>
                <p style="color: #e0e7ff; margin: 10px 0 0 0; font-size: 16px;">You've been invited to join as an Administrator</p>
            </div>
            
            <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                <h2 style="color: #1f2937; margin: 0 0 20px 0;">Welcome to the Admin Team, ${name}!</h2>
                
                <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0;">
                    You have been invited to join HireBlue as an Administrator. This gives you full access to manage the platform, users, and system settings.
                </p>
                
                <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                    <h3 style="color: #1e40af; margin: 0 0 10px 0; font-size: 18px;">Admin Privileges Include:</h3>
                    <ul style="color: #4b5563; margin: 0; padding-left: 20px;">
                        <li>User Management & Role Assignment</li>
                        <li>System Analytics & Reporting</li>
                        <li>Job & Application Management</li>
                        <li>Recruiter Invitation System</li>
                        <li>System Settings & Configuration</li>
                        <li>Platform Monitoring & Health</li>
                    </ul>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${inviteUrl}" 
                       style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                              color: white; 
                              padding: 15px 30px; 
                              text-decoration: none; 
                              border-radius: 8px; 
                              font-weight: bold; 
                              font-size: 16px;
                              display: inline-block;
                              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                        Complete Admin Registration
                    </a>
                </div>
                
                <p style="color: #6b7280; font-size: 14px; margin: 20px 0 0 0;">
                    This invitation link will expire in 7 days. If you have any questions, please contact the platform administrator.
                </p>
                
                <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px;">
                    <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                        If the button doesn't work, copy and paste this link into your browser:<br>
                        <a href="${inviteUrl}" style="color: #3b82f6; word-break: break-all;">${inviteUrl}</a>
                    </p>
                </div>
            </div>
        </div>
      `
    };

    await sgMail.send(msg);
    console.log(`✅ Admin invite email sent successfully to ${email}`);
    return true;

  } catch (error) {
    console.error('❌ Error sending admin invite email:', error);
    return false;
  }
}
