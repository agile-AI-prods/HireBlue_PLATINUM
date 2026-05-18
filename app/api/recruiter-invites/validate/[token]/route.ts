import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET: Validate invite token
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    // Use raw SQL to find the invite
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

    return NextResponse.json({
      invite: {
        id: inviteData.id,
        email: inviteData.email,
        territory: inviteData.territory,
        commission: inviteData.commission,
        expiresAt: inviteData.expiresAt
      }
    });

  } catch (error) {
    console.error('Error validating invite:', error);
    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
