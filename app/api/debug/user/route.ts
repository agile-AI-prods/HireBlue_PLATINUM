import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    
    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        emailVerified: true,
        createdAt: true,
        // Don't return password for security
      }
    });

    return NextResponse.json({ 
      exists: !!user,
      user: user || null,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error checking user:', error);
    return NextResponse.json({ 
      error: 'Failed to check user',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
