import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET: List all users with pagination and filtering
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const role = searchParams.get('role') || '';
        const search = searchParams.get('search') || '';
        const status = searchParams.get('status') || '';

        const skip = (page - 1) * limit;

        // Build where clause
        let whereClause: any = {};
        
        if (role) {
            whereClause.role = role;
        }
        
        if (search) {
            whereClause.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } }
            ];
        }

        if (status === 'active') {
            whereClause.emailVerified = { not: null };
        } else if (status === 'inactive') {
            whereClause.emailVerified = null;
        }

        // Get users with related data - simplified to avoid Prisma client issues
        const [users, totalCount] = await Promise.all([
            prisma.user.findMany({
                where: whereClause,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    emailVerified: true,
                    createdAt: true
                }
            }),
            prisma.user.count({ where: whereClause })
        ]);

        // Get profile data separately to avoid Prisma client issues
        const usersWithProfiles = await Promise.all(
            users.map(async (user) => {
                let profile = null;
                
                if (user.role === 'candidate') {
                    const candidate = await prisma.candidate.findUnique({
                        where: { userId: user.id },
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            phone: true
                        }
                    });
                    profile = candidate;
                } else if (user.role === 'employer') {
                    const employer = await prisma.employer.findUnique({
                        where: { userId: user.id },
                        select: {
                            id: true,
                            companyName: true,
                            phone: true
                        }
                    });
                    profile = employer;
                } else if (user.role === 'recruiter') {
                    const recruiter = await prisma.recruiter.findUnique({
                        where: { userId: user.id },
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            phone: true
                        }
                    });
                    profile = recruiter;
                }

                return {
                    ...user,
                    profile,
                    isActive: true // Default to true for all users
                };
            })
        );

        // Get role counts
        const roleCounts = await Promise.all([
            prisma.user.count({ where: { role: 'candidate' } }),
            prisma.user.count({ where: { role: 'employer' } }),
            prisma.user.count({ where: { role: 'recruiter' } }),
            prisma.user.count({ where: { role: 'admin' } })
        ]);

        const totalPages = Math.ceil(totalCount / limit);

        return NextResponse.json({
            users: usersWithProfiles,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            },
            roleCounts: {
                candidates: roleCounts[0],
                employers: roleCounts[1],
                recruiters: roleCounts[2],
                admins: roleCounts[3]
            }
        });

    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json(
            { error: 'Failed to fetch users' },
            { status: 500 }
        );
    }
}

// PUT: Update user status or role
export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { userId, action, data } = await request.json();

        if (!userId || !action) {
            return NextResponse.json(
                { error: 'User ID and action are required' },
                { status: 400 }
            );
        }

        let updatedUser;

        switch (action) {
            case 'updateRole':
                if (!data.role || !['candidate', 'employer', 'recruiter', 'admin'].includes(data.role)) {
                    return NextResponse.json(
                        { error: 'Invalid role' },
                        { status: 400 }
                    );
                }
                updatedUser = await prisma.user.update({
                    where: { id: userId },
                    data: { role: data.role }
                });
                break;

            case 'toggleStatus':
                // This would require additional logic to handle different user types
                // For now, we'll just update the emailVerified field
                const user = await prisma.user.findUnique({ where: { id: userId } });
                if (!user) {
                    return NextResponse.json(
                        { error: 'User not found' },
                        { status: 404 }
                    );
                }
                
                updatedUser = await prisma.user.update({
                    where: { id: userId },
                    data: { 
                        emailVerified: user.emailVerified ? null : new Date()
                    }
                });
                break;

            case 'deleteUser':
                // Get user first to get email
                const userToDelete = await prisma.user.findUnique({
                    where: { id: userId },
                    select: { email: true }
                });
                
                if (!userToDelete) {
                    return NextResponse.json(
                        { error: 'User not found' },
                        { status: 404 }
                    );
                }
                
                // Soft delete by updating emailVerified to null
                updatedUser = await prisma.user.update({
                    where: { id: userId },
                    data: { 
                        emailVerified: null,
                        email: `deleted_${Date.now()}_${userToDelete.email}`
                    }
                });
                break;

            default:
                return NextResponse.json(
                    { error: 'Invalid action' },
                    { status: 400 }
                );
        }

        return NextResponse.json({
            success: true,
            user: updatedUser
        });

    } catch (error) {
        console.error('Error updating user:', error);
        return NextResponse.json(
            { error: 'Failed to update user' },
            { status: 500 }
        );
    }
}
