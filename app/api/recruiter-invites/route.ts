import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import { sendRecruiterInviteEmail } from '@/lib/email';

const prisma = new PrismaClient();

// GET: List all invites
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (user?.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Use raw SQL to query the RecruiterInvite table
    const invites = await prisma.$queryRaw`
      SELECT 
        ri.*,
        u.name as inviter_name,
        u.email as inviter_email
      FROM "RecruiterInvite" ri
      LEFT JOIN "User" u ON ri."invitedBy" = u.id
      ORDER BY ri."createdAt" DESC
    `;

    return NextResponse.json({
      invites: (invites as any[]).map(invite => ({
        id: invite.id,
        email: invite.email,
        territory: invite.territory,
        commission: invite.commission,
        expiresAt: invite.expiresAt,
        isUsed: invite.isUsed,
        createdAt: invite.createdAt,
        inviter: {
          name: invite.inviter_name,
          email: invite.inviter_email
        }
      }))
    });

  } catch (error) {
    console.error('Error fetching invites:', error);
    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

// POST: Send recruiter invite
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (user?.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { email, territory, commission } = await request.json();

    if (!email) {
      return NextResponse.json({
        error: 'Email is required'
      }, { status: 400 });
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json({
        error: 'User with this email already exists'
      }, { status: 400 });
    }

    // Check if invite already exists using raw SQL
    const existingInvite = await prisma.$queryRaw`
      SELECT * FROM "RecruiterInvite" WHERE email = ${email} AND "isUsed" = false
    `;

    if ((existingInvite as any[]).length > 0) {
      return NextResponse.json({
        error: 'Invite already sent to this email'
      }, { status: 400 });
    }

    // Generate unique token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

    // Create invite using raw SQL
    const invite = await prisma.$queryRaw`
      INSERT INTO "RecruiterInvite" (
        id, email, token, "invitedBy", territory, commission, "expiresAt", "isUsed", "createdAt", "updatedAt"
      ) VALUES (
        gen_random_uuid(), ${email}, ${token}, ${session.user.id}, ${territory || null}, ${commission || 0.5}, ${expiresAt}, false, NOW(), NOW()
      ) RETURNING *
    `;

    // Send email with invite link
    const inviteLink = `${process.env.NEXTAUTH_URL}/register-recruiter/${token}`;
    console.log('Invite link:', inviteLink);
    
    // Send invite email
    const emailSent = await sendRecruiterInviteEmail({
      email,
      inviteLink,
      territory: territory || undefined,
      commission: commission || 0.5,
      expiresAt
    });
    
    if (!emailSent) {
      console.warn('⚠️ Failed to send invite email, but invite was created');
    }

    return NextResponse.json({
      success: true,
      message: 'Invite sent successfully',
      invite: {
        id: (invite as any[])[0].id,
        email: (invite as any[])[0].email,
        expiresAt: (invite as any[])[0].expiresAt,
        inviteLink
      }
    });

  } catch (error) {
    console.error('Error sending invite:', error);
    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
