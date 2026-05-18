import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { exchangeCodeForTokens } from '@/lib/googleCalendar';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.redirect('/login?error=unauthorized');
    }

    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      return NextResponse.redirect('/recruiters-dashboard/my-profile?error=calendar_auth_denied');
    }

    if (!code) {
      return NextResponse.redirect('/recruiters-dashboard/my-profile?error=no_auth_code');
    }

    try {
      const tokens = await exchangeCodeForTokens(code);

      // Store tokens in database (you'll need to add these fields to your user/recruiter model)
      await prisma.user.update({
        where: { id: session.user.id },
        data: {
          googleCalendarAccessToken: tokens.access_token,
          googleCalendarRefreshToken: tokens.refresh_token,
          googleCalendarTokenExpiry: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
        }
      });

      return NextResponse.redirect('/recruiters-dashboard/my-profile?success=calendar_connected');

    } catch (tokenError) {
      console.error('Token exchange error:', tokenError);
      return NextResponse.redirect('/recruiters-dashboard/my-profile?error=token_exchange_failed');
    }

  } catch (error) {
    console.error('Error in GET /api/auth/google-calendar/callback:', error);
    return NextResponse.redirect('/recruiters-dashboard/my-profile?error=callback_failed');
  }
}
