import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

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

    // Validate invite
    const invite = await (prisma as any).recruiterInvite.findUnique({
      where: { token }
    });

    if (!invite) {
      return NextResponse.json({
        error: 'Invalid invite token'
      }, { status: 404 });
    }

    if (invite.isUsed) {
      return NextResponse.json({
        error: 'This invite has already been used'
      }, { status: 400 });
    }

    if (new Date() > invite.expiresAt) {
      return NextResponse.json({
        error: 'This invite has expired'
      }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: invite.email }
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
          email: invite.email,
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
          territory: invite.territory || null,
          commission: invite.commission || 0.5,
          totalPlacements: 0,
          totalRevenue: 0,
          monthlySubmittals: 0
        }
      });

      // Mark invite as used
      await (tx as any).recruiterInvite.update({
        where: { id: invite.id },
        data: { isUsed: true }
      });

      return { user: newUser, recruiter: newRecruiter };
    });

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
