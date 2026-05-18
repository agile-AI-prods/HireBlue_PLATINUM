import { NextRequest, NextResponse } from 'next/server';
import { sendRecruiterInviteEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({
        error: 'Email is required'
      }, { status: 400 });
    }

    // Test email sending
    const emailSent = await sendRecruiterInviteEmail({
      email,
      inviteLink: `${process.env.NEXTAUTH_URL}/register-recruiter/test-token`,
      territory: 'Test Territory',
      commission: 0.5,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    });

    if (emailSent) {
      return NextResponse.json({
        success: true,
        message: 'Test email sent successfully'
      });
    } else {
      return NextResponse.json({
        error: 'Failed to send test email'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Error sending test email:', error);
    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  }
}
