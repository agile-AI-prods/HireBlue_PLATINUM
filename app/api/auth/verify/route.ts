import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')
    if (!token) return NextResponse.redirect(new URL('/login?error=invalid_token', request.url))

    const record = await prisma.verificationToken.findUnique({ where: { token } })
    if (!record || record.expires < new Date()) {
      return NextResponse.redirect(new URL('/login?error=expired_token', request.url))
    }

    // Get full user details
    const user = await prisma.user.findUnique({
      where: { email: record.identifier },
      select: { 
        id: true,
        email: true, 
        name: true,
        role: true,
        emailVerified: true
      }
    })

    if (!user) {
      return NextResponse.redirect(new URL('/login?error=user_not_found', request.url))
    }

    console.log('🔍 Email verification for user:', {
      email: user.email,
      role: user.role,
      alreadyVerified: !!user.emailVerified
    });

    // Mark user as verified
    await prisma.user.update({
      where: { email: record.identifier },
      data: { emailVerified: new Date() },
    })

    // Consume token
    await prisma.verificationToken.delete({ where: { token } })

    console.log('✅ Email verification completed for:', user.email);

    // Create a temporary auto-login token
    const autoLoginToken = crypto.randomUUID();
    
    // Store auto-login token in database with short expiry (5 minutes)
    await prisma.verificationToken.create({
      data: {
        identifier: `auto-login:${user.email}`,
        token: autoLoginToken,
        expires: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      }
    });

    console.log('🔑 Auto-login token created');

    // Redirect to login with auto-login token
    const loginUrl = `/login?auto_login=${autoLoginToken}&email=${encodeURIComponent(user.email)}&role=${user.role}`;
    
    console.log('🔄 Redirecting to login for auto-login:', loginUrl);

    return NextResponse.redirect(new URL(loginUrl, request.url))
  } catch (error) {
    console.error('❌ Email verification error:', error);
    return NextResponse.redirect(new URL('/login?error=verify_failed', request.url))
  }
}


