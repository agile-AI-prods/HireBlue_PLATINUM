import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has recruiter role
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (user?.role !== 'recruiter') {
      return NextResponse.json({ error: 'Access denied. Recruiter role required.' }, { status: 403 });
    }

    const { currentPassword, newPassword } = await request.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ 
        error: 'Current password and new password are required' 
      }, { status: 400 });
    }

    // Validate new password strength
    const passwordErrors = [];
    if (newPassword.length < 8) passwordErrors.push('At least 8 characters long');
    if (!/(?=.*[a-z])/.test(newPassword)) passwordErrors.push('Include lowercase letters');
    if (!/(?=.*[A-Z])/.test(newPassword)) passwordErrors.push('Include uppercase letters');
    if (!/(?=.*\d)/.test(newPassword)) passwordErrors.push('Include at least one number');
    if (!/(?=.*[!@#$%^&*])/.test(newPassword)) passwordErrors.push('Include special characters');

    if (passwordErrors.length > 0) {
      return NextResponse.json({ 
        error: 'Password does not meet requirements',
        details: passwordErrors
      }, { status: 400 });
    }

    // Get user with password
    const userWithPassword = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { password: true }
    });

    if (!userWithPassword) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Verify current password
    if (!userWithPassword.password) {
      return NextResponse.json({ 
        error: 'No password set for this account' 
      }, { status: 400 });
    }

    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, userWithPassword.password);
    if (!isCurrentPasswordValid) {
      return NextResponse.json({ 
        error: 'Current password is incorrect' 
      }, { status: 400 });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: session.user.id },
      data: { password: hashedNewPassword }
    });

    return NextResponse.json({ 
      success: true,
      message: 'Password updated successfully' 
    });

  } catch (error) {
    console.error('Error in POST /api/recruiters/change-password:', error);
    return NextResponse.json({ 
      error: 'Failed to update password' 
    }, { status: 500 });
  }
}
