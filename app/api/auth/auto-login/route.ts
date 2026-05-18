import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const { token, email } = await request.json()
    
    if (!token || !email) {
      return NextResponse.json({ error: 'Token and email are required' }, { status: 400 })
    }

    console.log('🔍 Auto-login verification for:', email);

    // Verify the auto-login token
    const record = await prisma.verificationToken.findUnique({ 
      where: { token }
    })

    if (!record || record.expires < new Date()) {
      console.log('❌ Auto-login token invalid or expired');
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 })
    }

    // Check if token is for the correct email
    if (record.identifier !== `auto-login:${email}`) {
      console.log('❌ Auto-login token email mismatch');
      return NextResponse.json({ error: 'Token email mismatch' }, { status: 401 })
    }

    // Get user details
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        emailVerified: true
      }
    })

    if (!user || !user.emailVerified) {
      console.log('❌ User not found or email not verified');
      return NextResponse.json({ error: 'User not found or email not verified' }, { status: 404 })
    }

    // Consume the auto-login token (safe delete)
    try {
      await prisma.verificationToken.delete({ where: { token } })
      console.log('✅ Auto-login token consumed for:', email);
    } catch (deleteError) {
      console.log('⚠️ Token already consumed or deleted for:', email);
    }

    console.log('✅ Auto-login token verified for:', email);

    return NextResponse.json({ user })
  } catch (error) {
    console.error('❌ Auto-login verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
