import { google } from 'googleapis';

// Initialize Google Calendar client
const getGoogleCalendarClient = (accessToken: string) => {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials({
    access_token: accessToken,
  });

  return google.calendar({ version: 'v3', auth: oauth2Client });
};

interface CalendarEvent {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  attendeeEmails: string[];
  location?: string;
  meetingLink?: string;
}

export const createCalendarEvent = async (
  accessToken: string,
  event: CalendarEvent
): Promise<{ eventId: string; meetingLink: string; htmlLink: string }> => {
  try {
    const calendar = getGoogleCalendarClient(accessToken);

    const calendarEvent = {
      summary: event.title,
      description: event.description,
      start: {
        dateTime: event.startTime,
        timeZone: 'America/New_York', // Default timezone, should be configurable
      },
      end: {
        dateTime: event.endTime,
        timeZone: 'America/New_York',
      },
      attendees: event.attendeeEmails.map(email => ({ email })),
      location: event.location,
      conferenceData: {
        createRequest: {
          requestId: `interview-${Date.now()}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet'
          }
        }
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 }, // 1 day before
          { method: 'popup', minutes: 30 }, // 30 minutes before
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: calendarEvent,
      conferenceDataVersion: 1,
      sendUpdates: 'all',
    });

    const createdEvent = response.data;
    const meetingLink = createdEvent.conferenceData?.entryPoints?.[0]?.uri || 
                       createdEvent.hangoutLink || 
                       `https://meet.google.com/${createdEvent.conferenceData?.conferenceId}` ||
                       '';

    return {
      eventId: createdEvent.id!,
      meetingLink,
      htmlLink: createdEvent.htmlLink!
    };

  } catch (error) {
    console.error('Error creating calendar event:', error);
    throw new Error('Failed to create calendar event');
  }
};

export const updateCalendarEvent = async (
  accessToken: string,
  eventId: string,
  updates: Partial<CalendarEvent>
): Promise<void> => {
  try {
    const calendar = getGoogleCalendarClient(accessToken);

    const updateData: any = {};
    
    if (updates.title) updateData.summary = updates.title;
    if (updates.description) updateData.description = updates.description;
    if (updates.startTime) {
      updateData.start = {
        dateTime: updates.startTime,
        timeZone: 'America/New_York',
      };
    }
    if (updates.endTime) {
      updateData.end = {
        dateTime: updates.endTime,
        timeZone: 'America/New_York',
      };
    }
    if (updates.attendeeEmails) {
      updateData.attendees = updates.attendeeEmails.map(email => ({ email }));
    }
    if (updates.location) updateData.location = updates.location;

    await calendar.events.patch({
      calendarId: 'primary',
      eventId,
      requestBody: updateData,
      sendUpdates: 'all',
    });

  } catch (error) {
    console.error('Error updating calendar event:', error);
    throw new Error('Failed to update calendar event');
  }
};

export const deleteCalendarEvent = async (
  accessToken: string,
  eventId: string
): Promise<void> => {
  try {
    const calendar = getGoogleCalendarClient(accessToken);

    await calendar.events.delete({
      calendarId: 'primary',
      eventId,
      sendUpdates: 'all',
    });

  } catch (error) {
    console.error('Error deleting calendar event:', error);
    throw new Error('Failed to delete calendar event');
  }
};

export const getCalendarEvents = async (
  accessToken: string,
  timeMin: string,
  timeMax: string
): Promise<any[]> => {
  try {
    const calendar = getGoogleCalendarClient(accessToken);

    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin,
      timeMax,
      maxResults: 50,
      singleEvents: true,
      orderBy: 'startTime',
    });

    return response.data.items || [];

  } catch (error) {
    console.error('Error fetching calendar events:', error);
    throw new Error('Failed to fetch calendar events');
  }
};

// Generate OAuth URL for Google Calendar access
export const getGoogleCalendarAuthUrl = (): string => {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  const scopes = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/calendar.events'
  ];

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent'
  });
};

// Exchange authorization code for access token
export const exchangeCodeForTokens = async (code: string): Promise<any> => {
  try {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    const { tokens } = await oauth2Client.getToken(code);
    return tokens;

  } catch (error) {
    console.error('Error exchanging code for tokens:', error);
    throw new Error('Failed to exchange authorization code');
  }
};
