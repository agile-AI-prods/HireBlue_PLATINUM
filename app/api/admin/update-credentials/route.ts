import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { getDefaultAdminCredentials, isAdminConfigured } from '@/lib/admin-auth';

const prisma = new PrismaClient();

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    // Check if user is admin
    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Check if admin credentials are configured
    if (!isAdminConfigured()) {
      return NextResponse.json({
        error: 'Admin credentials not configured in environment variables'
      }, { status: 400 });
    }

    // Get credentials from environment
    const credentials = getDefaultAdminCredentials();
    
    // Find existing admin account
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'admin' }
    });

    if (!existingAdmin) {
      return NextResponse.json({
        error: 'No admin account found'
      }, { status: 404 });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(credentials.password, 12);

    // Update the admin account with new credentials
    const updatedAdmin = await prisma.user.update({
      where: { id: existingAdmin.id },
      data: {
        email: credentials.email,
        password: hashedPassword,
        name: credentials.name,
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Admin credentials updated successfully',
      admin: {
        id: updatedAdmin.id,
        email: updatedAdmin.email,
        name: updatedAdmin.name,
        role: updatedAdmin.role
      }
    });

  } catch (error) {
    console.error('Error updating admin credentials:', error);
    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
