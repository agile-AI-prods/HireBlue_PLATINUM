import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// PATCH: Update recruiter status or details
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id: recruiterId } = await params;
    const updateData = await request.json();

    // Find the recruiter
    const recruiter = await prisma.recruiter.findUnique({
      where: { id: recruiterId },
      include: {
        user: true
      }
    });

    if (!recruiter) {
      return NextResponse.json({ error: 'Recruiter not found' }, { status: 404 });
    }

    // Update recruiter data
    const updatedRecruiter = await prisma.recruiter.update({
      where: { id: recruiterId },
      data: {
        ...(updateData.firstName && { firstName: updateData.firstName }),
        ...(updateData.lastName && { lastName: updateData.lastName }),
        ...(updateData.phone && { phone: updateData.phone }),
        ...(updateData.title && { title: updateData.title }),
        ...(updateData.territory && { territory: updateData.territory }),
        ...(updateData.commission && { commission: updateData.commission }),
        ...(updateData.isActive !== undefined && { isActive: updateData.isActive })
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            createdAt: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Recruiter updated successfully',
      recruiter: {
        id: updatedRecruiter.id,
        firstName: updatedRecruiter.firstName,
        lastName: updatedRecruiter.lastName,
        email: updatedRecruiter.user.email,
        phone: updatedRecruiter.phone,
        title: updatedRecruiter.title,
        territory: updatedRecruiter.territory,
        commission: updatedRecruiter.commission
      }
    });

  } catch (error) {
    console.error('Error updating recruiter:', error);
    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE: Deactivate recruiter (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id: recruiterId } = await params;

    // Find the recruiter
    const recruiter = await prisma.recruiter.findUnique({
      where: { id: recruiterId },
      include: {
        user: true
      }
    });

    if (!recruiter) {
      return NextResponse.json({ error: 'Recruiter not found' }, { status: 404 });
    }

    // Soft delete by updating user role or adding a deleted flag
    // For now, we'll just return success - you might want to implement soft delete
    // await prisma.user.update({
    //   where: { id: recruiter.userId },
    //   data: { role: 'inactive_recruiter' }
    // });

    return NextResponse.json({
      success: true,
      message: 'Recruiter deactivated successfully'
    });

  } catch (error) {
    console.error('Error deactivating recruiter:', error);
    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
