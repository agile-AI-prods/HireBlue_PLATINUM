import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';
import { sendAdminInviteEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { name, email } = await request.json();

        if (!name || !email) {
            return NextResponse.json(
                { error: 'Name and email are required' },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'User with this email already exists' },
                { status: 400 }
            );
        }

        // Check if there's already a pending invite using raw SQL
        const existingInviteResult = await prisma.$queryRaw`
            SELECT id, email, "isUsed", "expiresAt" 
            FROM "AdminInvite" 
            WHERE email = ${email}
        ` as any[];

        if (existingInviteResult.length > 0) {
            const existingInvite = existingInviteResult[0];
            if (!existingInvite.isUsed) {
                return NextResponse.json(
                    { error: 'An invitation has already been sent to this email' },
                    { status: 400 }
                );
            }
        }

        // Generate unique token
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

        // Create admin invite using raw SQL
        const adminInviteResult = await prisma.$queryRaw`
            INSERT INTO "AdminInvite" (id, email, token, "invitedBy", "expiresAt", "isUsed", "createdAt", "updatedAt")
            VALUES (gen_random_uuid(), ${email}, ${token}, ${session.user.id}, ${expiresAt}, false, NOW(), NOW())
            RETURNING id, email, "expiresAt"
        ` as any[];

        const adminInvite = adminInviteResult[0];

        // Send invitation email
        const inviteUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/register-admin/${token}`;
        
        try {
            await sendAdminInviteEmail(email, name, inviteUrl);
        } catch (emailError) {
            console.error('Failed to send admin invite email:', emailError);
            // Don't fail the request if email fails
        }

        return NextResponse.json({
            success: true,
            message: 'Admin invitation sent successfully',
            invite: {
                id: adminInvite.id,
                email: adminInvite.email,
                expiresAt: adminInvite.expiresAt
            }
        });

    } catch (error) {
        console.error('Error creating admin invite:', error);
        return NextResponse.json(
            { error: 'Failed to send admin invitation' },
            { status: 500 }
        );
    }
}
