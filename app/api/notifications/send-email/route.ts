import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sendNotificationEmail } from '@/lib/sendgrid';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { recipientEmail, recipientName, type, data } = body;

    // Validate required fields
    if (!recipientEmail || !recipientName || !type || !data) {
      return NextResponse.json({ 
        error: 'Missing required fields: recipientEmail, recipientName, type, data' 
      }, { status: 400 });
    }

    // Validate email notification type
    const validTypes = [
      'interview_scheduled',
      'interview_reminder', 
      'placement_confirmed',
      'message_received',
      'ownership_expiring'
    ];

    if (!validTypes.includes(type)) {
      return NextResponse.json({ 
        error: `Invalid notification type. Valid types: ${validTypes.join(', ')}` 
      }, { status: 400 });
    }

    const success = await sendNotificationEmail({
      recipientEmail,
      recipientName,
      type,
      data
    });

    if (success) {
      return NextResponse.json({
        message: 'Email notification sent successfully',
        data: { recipientEmail, type }
      });
    } else {
      return NextResponse.json({ 
        error: 'Failed to send email notification' 
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Error in POST /api/notifications/send-email:', error);
    return NextResponse.json({ error: 'Failed to send email notification' }, { status: 500 });
  }
}
