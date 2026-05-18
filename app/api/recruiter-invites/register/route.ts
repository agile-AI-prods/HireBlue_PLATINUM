import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { sendWelcomeEmail } from '@/lib/email';

const prisma = new PrismaClient();

// POST: Register recruiter using invite
export async function POST(request: NextRequest) {
  try {
    const {
      token,
      firstName,
      lastName,
      phone,
      title,
      password
    } = await request.json();

    if (!token || !firstName || !lastName || !password) {
      return NextResponse.json({
        error: 'Missing required fields'
      }, { status: 400 });
    }

    // Validate invite using raw SQL
    const invite = await prisma.$queryRaw`
      SELECT * FROM "RecruiterInvite" WHERE token = ${token}
    `;

    const inviteData = (invite as any[])[0];

    if (!inviteData) {
      return NextResponse.json({
        error: 'Invalid invite token'
      }, { status: 404 });
    }

    if (inviteData.isUsed) {
      return NextResponse.json({
        error: 'This invite has already been used'
      }, { status: 400 });
    }

    if (new Date() > new Date(inviteData.expiresAt)) {
      return NextResponse.json({
        error: 'This invite has expired'
      }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: inviteData.email }
    });

    if (existingUser) {
      return NextResponse.json({
        error: 'User with this email already exists'
      }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user and recruiter in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user account
      const newUser = await tx.user.create({
        data: {
          email: inviteData.email,
          password: hashedPassword,
          role: 'recruiter',
          name: `${firstName} ${lastName}`,
          emailVerified: new Date()
        }
      });

      // Create recruiter profile
      const newRecruiter = await tx.recruiter.create({
        data: {
          userId: newUser.id,
          firstName,
          lastName,
          phone: phone || null,
          title: title || null,
          territory: inviteData.territory || null,
          commission: inviteData.commission || 0.5,
          totalPlacements: 0,
          totalRevenue: 0,
          monthlySubmittals: 0
        }
      });

      // Mark invite as used using raw SQL
      await tx.$executeRaw`
        UPDATE "RecruiterInvite" 
        SET "isUsed" = true, "updatedAt" = NOW() 
        WHERE id = ${inviteData.id}
      `;

      return { user: newUser, recruiter: newRecruiter };
    });

    // Send welcome email
    const emailSent = await sendWelcomeEmail(
      result.user.email,
      firstName,
      password
    );
    
    if (!emailSent) {
      console.warn('⚠️ Failed to send welcome email, but registration was successful');
    }

    return NextResponse.json({
      success: true,
      message: 'Registration successful',
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role
      }
    });

  } catch (error) {
    console.error('Error registering recruiter:', error);
    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
