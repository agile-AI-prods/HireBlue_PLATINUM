import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
    try {
        const { token, name, password } = await request.json();

        if (!token || !name || !password) {
            return NextResponse.json(
                { error: 'Token, name, and password are required' },
                { status: 400 }
            );
        }

        // Validate password strength
        if (password.length < 8) {
            return NextResponse.json(
                { error: 'Password must be at least 8 characters long' },
                { status: 400 }
            );
        }

        // Find the invite by token using raw SQL
        const inviteResult = await prisma.$queryRaw`
            SELECT * FROM "AdminInvite" WHERE token = ${token}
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

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: invite.email }
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'User with this email already exists' },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create admin user and mark invite as used using raw SQL
        const userResult = await prisma.$queryRaw`
            INSERT INTO "User" (id, email, password, role, name, "emailVerified", "createdAt", "updatedAt")
            VALUES (gen_random_uuid(), ${invite.email}, ${hashedPassword}, 'admin', ${name}, NOW(), NOW(), NOW())
            RETURNING id, email, name, role
        ` as any[];

        const newUser = userResult[0];

        // Mark invite as used
        await prisma.$executeRaw`
            UPDATE "AdminInvite" 
            SET "isUsed" = true, "updatedAt" = NOW() 
            WHERE id = ${invite.id}
        `;

        return NextResponse.json({
            success: true,
            message: 'Admin account created successfully',
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('Error creating admin account:', error);
        return NextResponse.json(
            { error: 'Failed to create admin account' },
            { status: 500 }
        );
    }
}
