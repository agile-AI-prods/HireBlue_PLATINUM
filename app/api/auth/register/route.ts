import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { SendGridService } from '@/lib/sendgrid'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const { email, password, role, fullName } = await request.json()
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })
    
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 })
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)
    
    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role,
        name: fullName
      }
    })
    
    // Create profile based on role
    if (role === 'candidate') {
      const [firstName, ...rest] = (fullName || '').split(' ')
      const lastName = rest.join(' ').trim()
      await prisma.candidate.create({
        data: {
          userId: user.id,
          firstName: firstName || fullName || '',
          lastName: lastName || ''
        }
      })
    } else if (role === 'employer') {
      await prisma.employer.create({
        data: {
          userId: user.id,
          companyName: fullName
        }
      })
    }
    
    // Create email verification token
    const token = crypto.randomBytes(32).toString('hex')
    const expires = new Date(Date.now() + 1000 * 60 * 60 * 24) // 24 hours

    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token,
        expires,
      },
    })

    const verifyUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/auth/verify?token=${token}`

    // Send email confirmation link (and welcome copy)
    SendGridService.sendEmail({
      to: email,
      subject: 'Confirm your email for HireBlue',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Welcome to HireBlue!</h2>
          <p>Hi ${fullName || 'there'},</p>
          <p>Thanks for registering. Please confirm your email to activate your account:</p>
          <p style="margin:24px 0;">
            <a href="${verifyUrl}" style="background-color:#2563eb;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;">Confirm Email</a>
          </p>
          <p>Or copy and paste this link into your browser:</p>
          <p><a href="${verifyUrl}">${verifyUrl}</a></p>
          <p>This link expires in 24 hours.</p>
        </div>
      `,
    })
      .then(result => {
        if (result.success) {
          console.log('Verification email sent successfully')
        } else {
          console.error('Failed to send verification email:', result.error)
        }
      })
      .catch(error => {
        console.error('Verification email error:', error)
      })

    return NextResponse.json({ 
      message: 'User created successfully',
      userId: user.id 
    })
  } catch (error) {
    console.error('error', error);
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}
