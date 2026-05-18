import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createCalendarEvent } from '@/lib/googleCalendar';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { 
        role: true,
        googleCalendarAccessToken: true,
        googleCalendarTokenExpiry: true
      }
    });

    if (user?.role !== 'recruiter') {
      return NextResponse.json({ error: 'Access denied. Recruiter role required.' }, { status: 403 });
    }

    const body = await request.json();
    const {
      candidateId,
      employerId,
      title,
      description,
      startTime,
      endTime,
      type,
      location,
      candidateEmail,
      employerEmail,
      createCalendarEvent: shouldCreateCalendarEvent = true
    } = body;

    // Validate required fields
    if (!candidateId || !employerId || !title || !startTime || !endTime || !type) {
      return NextResponse.json({ 
        error: 'Missing required fields: candidateId, employerId, title, startTime, endTime, type' 
      }, { status: 400 });
    }

    const recruiter = await prisma.recruiter.findUnique({
      where: { userId: session.user.id }
    });

    if (!recruiter) {
      return NextResponse.json({ error: 'Recruiter profile not found' }, { status: 404 });
    }

    let calendarEventId = null;
    let meetingLink = null;
    let calendarLink = null;

    // Create Google Calendar event if user has connected their calendar
    if (shouldCreateCalendarEvent && user.googleCalendarAccessToken) {
      try {
        // Check if token is still valid
        const now = new Date();
        const tokenExpiry = user.googleCalendarTokenExpiry;
        
        if (!tokenExpiry || now >= tokenExpiry) {
          throw new Error('Google Calendar token expired');
        }

        const attendeeEmails = [candidateEmail, employerEmail].filter(Boolean);
        
        const calendarEvent = await createCalendarEvent(
          user.googleCalendarAccessToken,
          {
            title: `Interview: ${title}`,
            description: description || `Interview scheduled between candidate and ${employerEmail}`,
            startTime,
            endTime,
            attendeeEmails,
            location: type === 'in-person' ? location : undefined
          }
        );

        calendarEventId = calendarEvent.eventId;
        meetingLink = calendarEvent.meetingLink;
        calendarLink = calendarEvent.htmlLink;

      } catch (calendarError) {
        console.error('Calendar event creation failed:', calendarError);
        // Continue without calendar event - don't fail the entire request
      }
    }

    // Create interview record in database
    // Note: You'll need to create an Interview model in your Prisma schema
    const interview = {
      id: `interview_${Date.now()}`,
      candidateId,
      employerId,
      recruiterId: recruiter.id,
      title,
      description,
      scheduledAt: startTime,
      endTime,
      type,
      location: type === 'in-person' ? location : null,
      meetingLink: meetingLink || null,
      calendarEventId,
      calendarLink,
      status: 'scheduled',
      createdAt: new Date().toISOString()
    };

    // In production, save to database:
    // await prisma.interview.create({ data: interview });

    return NextResponse.json({
      message: 'Interview scheduled successfully',
      data: {
        ...interview,
        calendarCreated: !!calendarEventId,
        googleMeetLink: meetingLink
      }
    });

  } catch (error) {
    console.error('Error in POST /api/recruiters/interviews/schedule:', error);
    return NextResponse.json({ error: 'Failed to schedule interview' }, { status: 500 });
  }
}
