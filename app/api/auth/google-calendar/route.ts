import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getGoogleCalendarAuthUrl } from '@/lib/googleCalendar';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const authUrl = getGoogleCalendarAuthUrl();

    return NextResponse.json({
      authUrl,
      message: 'Google Calendar authorization URL generated'
    });

  } catch (error) {
    console.error('Error in GET /api/auth/google-calendar:', error);
    return NextResponse.json({ error: 'Failed to generate auth URL' }, { status: 500 });
  }
}
