import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';
import { withErrorHandling, requireAuth } from '@/lib/errors/errorHandler';
import bcrypt from 'bcryptjs';
import { getRecruiterStats } from '@/lib/utils/recruiterStats';

// GET: Fetch all recruiters
export const GET = withErrorHandling(async (request: NextRequest) => {
  const session = await getServerSession(authOptions);
  const validatedSession = requireAuth(['admin'])(session);

  const recruiters = await executeWithRetry(async () => {
    return await prisma.recruiter.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            createdAt: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }, 'Fetch recruiters for admin');

  // Format the response with real-time statistics
  const formattedRecruiters = await Promise.all(recruiters.map(async (recruiter) => {
    // Get real-time statistics from placement data
    const realTimeStats = await getRecruiterStats(recruiter.id);

    return {
      id: recruiter.id,
      firstName: recruiter.firstName,
      lastName: recruiter.lastName,
      email: recruiter.user.email,
      phone: recruiter.phone,
      title: recruiter.title,
      territory: recruiter.territory,
      commission: recruiter.commission,
      // Use real-time data instead of static fields
      totalPlacements: realTimeStats.totalPlacements,
      totalRevenue: realTimeStats.totalRevenue,
      avgTimeToPlacement: realTimeStats.avgTimeToPlacement,
      monthlySubmittals: recruiter.monthlySubmittals,
      isActive: (recruiter as any).isActive ?? true,
      createdAt: recruiter.user.createdAt
    };
  }));

  return NextResponse.json({
    recruiters: formattedRecruiters
  });
});

// POST: Create new recruiter
export const POST = withErrorHandling(async (request: NextRequest) => {
  const session = await getServerSession(authOptions);
  const validatedSession = requireAuth(['admin'])(session);

  const {
    firstName,
    lastName,
    email,
    phone,
    title,
    territory,
    commission,
    password
  } = await request.json();

  // Validate required fields
  if (!firstName || !lastName || !email || !password) {
    return NextResponse.json({
      error: 'Missing required fields: firstName, lastName, email, password'
    }, { status: 400 });
  }

  // Check if email already exists
  const existingUser = await executeWithRetry(async () => {
    return await prisma.user.findUnique({
      where: { email }
    });
  }, 'Check existing user email');

  if (existingUser) {
    return NextResponse.json({
      error: 'Email already exists'
    }, { status: 400 });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user and recruiter in a transaction
  const result = await executeWithRetry(async () => {
    return await prisma.$transaction(async (tx) => {
      // Create user account
      const newUser = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          role: 'recruiter',
          name: `${firstName} ${lastName}`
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
          territory: territory || null,
          commission: commission || 0.5,
          totalPlacements: 0,
          totalRevenue: 0,
          monthlySubmittals: 0
        }
      });

      return { user: newUser, recruiter: newRecruiter };
    });
  }, 'Create recruiter transaction');

  // TODO: Send welcome email with login credentials
  // await sendWelcomeEmail(email, firstName, password);

  return NextResponse.json({
    success: true,
    message: 'Recruiter created successfully',
    recruiter: {
      id: result.recruiter.id,
      firstName: result.recruiter.firstName,
      lastName: result.recruiter.lastName,
      email: result.user.email
    }
  });
});
