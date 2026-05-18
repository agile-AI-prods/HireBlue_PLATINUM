import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { isAdminConfigured } from '@/lib/admin-auth';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Check if admin credentials are configured
    if (!isAdminConfigured()) {
      return NextResponse.json({
        error: 'Admin credentials not configured in environment variables'
      }, { status: 400 });
    }

    // Check if admin user exists
    const adminExists = await prisma.user.findFirst({
      where: { role: 'admin' }
    });

    return NextResponse.json({
      adminExists: !!adminExists,
      configured: true
    });

  } catch (error) {
    console.error('Error checking admin status:', error);
    return NextResponse.json({
      error: 'Internal server error'
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
