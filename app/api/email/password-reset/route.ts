import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { SendGridService } from '@/lib/sendgrid'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      // Don't reveal if user exists or not for security
      return NextResponse.json({ 
        success: true, 
        message: 'If the email exists, a password reset link has been sent' 
      })
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetTokenExpiry = new Date(Date.now() + 3600000) // 1 hour from now

    // Save reset token to user (you might want to create a separate table for this)
    await prisma.user.update({
      where: { id: user.id },
      data: {
        // Note: You'll need to add these fields to your User model
        // resetToken,
        // resetTokenExpiry
      }
    })

    const result = await SendGridService.sendPasswordResetEmail(email, resetToken)

    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: 'Password reset email sent successfully' 
      })
    } else {
      return NextResponse.json({ 
        error: 'Failed to send password reset email', 
        details: result.error 
      }, { status: 500 })
    }
  } catch (error) {
    console.error('Password reset email API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
