import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ token: string }> }
) {
    try {
        const { token } = await params;

        // Find the invite by token using raw SQL
        const inviteResult = await prisma.$queryRaw`
            SELECT ai.*, u.name as inviter_name, u.email as inviter_email
            FROM "AdminInvite" ai
            LEFT JOIN "User" u ON ai."invitedBy" = u.id
            WHERE ai.token = ${token}
        ` as any[];

        const invite = inviteResult[0];

        if (!invite) {
            return NextResponse.json(
                { error: 'Invalid invitation token' },
                { status: 404 }
            );
        }

        // Check if invite is expired
        if (invite.expiresAt < new Date()) {
            return NextResponse.json(
                { error: 'Invitation has expired' },
                { status: 400 }
            );
        }

        // Check if invite is already used
        if (invite.isUsed) {
            return NextResponse.json(
                { error: 'Invitation has already been used' },
                { status: 400 }
            );
        }

        return NextResponse.json({
            email: invite.email,
            isValid: true,
            isExpired: false,
            isUsed: false,
            invitedBy: invite.inviter_name || 'Admin',
            expiresAt: invite.expiresAt
        });

    } catch (error) {
        console.error('Error validating admin invite:', error);
        return NextResponse.json(
            { error: 'Failed to validate invitation' },
            { status: 500 }
        );
    }
}
