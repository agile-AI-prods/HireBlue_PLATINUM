import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    return NextResponse.json({ 
      session,
      hasSession: !!session,
      hasUserId: !!session?.user?.id,
      userRole: session?.user?.role,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error checking session:', error);
    return NextResponse.json({ 
      error: 'Failed to check session',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
