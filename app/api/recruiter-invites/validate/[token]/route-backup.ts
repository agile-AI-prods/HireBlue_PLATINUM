import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET: Validate invite token
export async function GET(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const token = params.token;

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

    return NextResponse.json({
      invite: {
        id: invite.id,
        email: invite.email,
        territory: invite.territory,
        commission: invite.commission,
        expiresAt: invite.expiresAt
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
