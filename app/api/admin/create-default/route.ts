import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { getDefaultAdminCredentials, isAdminConfigured } from '@/lib/admin-auth';

const prisma = new PrismaClient();

export async function POST() {
  try {
    // Check if admin credentials are configured
    if (!isAdminConfigured()) {
      return NextResponse.json({
        error: 'Admin credentials not configured in environment variables'
      }, { status: 400 });
    }

    // Check if admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'admin' }
    });

    if (existingAdmin) {
      return NextResponse.json({
        error: 'Admin user already exists'
      }, { status: 400 });
    }

    // Get credentials from environment
    const credentials = getDefaultAdminCredentials();
    
    // Create default admin
    const hashedPassword = await bcrypt.hash(credentials.password, 12);
    
    const admin = await prisma.user.create({
      data: {
        email: credentials.email,
        password: hashedPassword,
        role: 'admin',
        name: credentials.name,
        emailVerified: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Default admin created successfully',
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role
      }
    });

  } catch (error) {
    console.error('Error creating default admin:', error);
    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
