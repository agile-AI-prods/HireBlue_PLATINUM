import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  getRealtimeMatchUpdates,
  markNotificationsAsRead,
  getNotificationStats
} from '@/lib/realtime/matchUpdateSystem';

/**
 * GET /api/notifications
 * Get real-time notifications for the current user
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const unreadOnly = searchParams.get('unreadOnly') === 'true';
    const types = searchParams.get('types')?.split(',').filter(Boolean);
    const includeStats = searchParams.get('includeStats') === 'true';

    // Get notifications
    const notifications = await getRealtimeMatchUpdates(session.user.id, {
      limit,
      unreadOnly,
      types,
    });

    // Get stats if requested
    let stats = null;
    if (includeStats) {
      stats = await getNotificationStats(session.user.id);
    }

    return NextResponse.json({
      notifications,
      stats,
      metadata: {
        total: notifications.length,
        hasMore: notifications.length === limit,
        fetchedAt: new Date().toISOString(),
      }
    });

  } catch (error) {
    console.error('Notifications API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/notifications
 * Mark notifications as read
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json();
    const { notificationIds, markAllAsRead } = body;

    if (markAllAsRead) {
      // Mark all notifications as read
      await markNotificationsAsRead(session.user.id);
    } else if (notificationIds && Array.isArray(notificationIds)) {
      // Mark specific notifications as read
      await markNotificationsAsRead(session.user.id, notificationIds);
    } else {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    // Get updated stats
    const stats = await getNotificationStats(session.user.id);

    return NextResponse.json({
      success: true,
      message: markAllAsRead ? 'All notifications marked as read' : `${notificationIds?.length || 0} notifications marked as read`,
      stats,
    });

  } catch (error) {
    console.error('Mark notifications read API error:', error);
    return NextResponse.json(
      { error: 'Failed to mark notifications as read' },
      { status: 500 }
    );
  }
}