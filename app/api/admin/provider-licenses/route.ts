import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/provider-licenses - List all provider licenses
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '50');
        const search = searchParams.get('search') || '';
        const state = searchParams.get('state') || '';
        const status = searchParams.get('status') || '';

        const skip = (page - 1) * limit;

        // Build where clause
        const where: any = {};

        if (search) {
            where.OR = [
                { licenseNumber: { contains: search, mode: 'insensitive' } },
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
                { licenseType: { contains: search, mode: 'insensitive' } }
            ];
        }

        if (state) {
            where.state = state;
        }

        if (status) {
            where.status = { contains: status, mode: 'insensitive' };
        }

        const [licenses, totalCount] = await Promise.all([
            prisma.providerLicense.findMany({
                where,
                skip,
                take: limit,
                orderBy: { importedAt: 'desc' }
            }),
            prisma.providerLicense.count({ where })
        ]);

        // Get unique states and statuses for filters
        const [states, statuses] = await Promise.all([
            prisma.providerLicense.findMany({
                select: { state: true },
                distinct: ['state'],
                orderBy: { state: 'asc' }
            }),
            prisma.providerLicense.findMany({
                select: { status: true },
                distinct: ['status'],
                orderBy: { status: 'asc' }
            })
        ]);

        return NextResponse.json({
            licenses,
            totalCount,
            totalPages: Math.ceil(totalCount / limit),
            currentPage: page,
            filters: {
                states: states.map(s => s.state).filter(Boolean),
                statuses: statuses.map(s => s.status).filter(Boolean)
            }
        });

    } catch (error) {
        console.error('Error fetching provider licenses:', error);
        return NextResponse.json(
            { error: 'Failed to fetch provider licenses' },
            { status: 500 }
        );
    }
}

// POST /api/admin/provider-licenses - Create new provider license
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            provider,
            licenseType,
            licenseNumber,
            status,
            state,
            county,
            issueDate,
            expirationDate,
            firstName,
            lastName,
            phone,
            email,
            dateOfBirth,
            city,
            stateFull,
            zipcode,
            source
        } = body;

        // Validate required fields
        if (!licenseNumber || !state) {
            return NextResponse.json(
                { error: 'License number and state are required' },
                { status: 400 }
            );
        }

        // Check if license already exists
        const existing = await prisma.providerLicense.findFirst({
            where: { licenseNumber, state }
        });

        if (existing) {
            return NextResponse.json(
                { error: 'License already exists for this state' },
                { status: 409 }
            );
        }

        const license = await prisma.providerLicense.create({
            data: {
                provider: provider || 'MANUAL',
                licenseType: licenseType || '',
                licenseNumber,
                status: status || 'Active',
                state,
                county,
                issueDate: issueDate ? new Date(issueDate) : null,
                expirationDate: expirationDate ? new Date(expirationDate) : null,
                firstName,
                lastName,
                phone,
                email,
                dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
                city,
                stateFull,
                zipcode,
                source: source || 'manual'
            }
        });

        return NextResponse.json(license, { status: 201 });

    } catch (error) {
        console.error('Error creating provider license:', error);
        return NextResponse.json(
            { error: 'Failed to create provider license' },
            { status: 500 }
        );
    }
}

// PUT /api/admin/provider-licenses - Update provider license
export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const body = await request.json();
        const { id, ...updateData } = body;

        if (!id) {
            return NextResponse.json(
                { error: 'License ID is required' },
                { status: 400 }
            );
        }

        // Convert date strings to Date objects
        if (updateData.issueDate) {
            updateData.issueDate = new Date(updateData.issueDate);
        }
        if (updateData.expirationDate) {
            updateData.expirationDate = new Date(updateData.expirationDate);
        }
        if (updateData.dateOfBirth) {
            updateData.dateOfBirth = new Date(updateData.dateOfBirth);
        }

        const license = await prisma.providerLicense.update({
            where: { id },
            data: updateData
        });

        return NextResponse.json(license);

    } catch (error) {
        console.error('Error updating provider license:', error);
        return NextResponse.json(
            { error: 'Failed to update provider license' },
            { status: 500 }
        );
    }
}

// DELETE /api/admin/provider-licenses - Delete provider license
export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'License ID is required' },
                { status: 400 }
            );
        }

        await prisma.providerLicense.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Error deleting provider license:', error);
        return NextResponse.json(
            { error: 'Failed to delete provider license' },
            { status: 500 }
        );
    }
}
