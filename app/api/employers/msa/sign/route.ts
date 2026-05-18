import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has employer role
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (user?.role !== 'employer') {
      return NextResponse.json({ error: 'Access denied. Employer role required.' }, { status: 403 });
    }

    const employer = await prisma.employer.findUnique({
      where: { userId: session.user.id }
    });

    if (!employer) {
      return NextResponse.json({ error: 'Employer profile not found' }, { status: 404 });
    }

    const body = await request.json();
    const {
      signatureName,
      feeType,
      flatFeeCents,
      percentOfAnnualComp,
      netTermsDays,
      guaranteeDays,
      ownershipWindowDays
    } = body;

    // Validate signature name
    if (!signatureName || signatureName.trim().length < 2) {
      return NextResponse.json({ error: 'Valid signature name is required' }, { status: 400 });
    }

    // Get client IP for audit trail
    const clientIP = request.headers.get('x-forwarded-for') || 
                    request.headers.get('x-real-ip') || 
                    'unknown';

    // Create or update MSA
    const msa = await prisma.mSA.upsert({
      where: { employerId: employer.id },
      update: {
        status: 'signed',
        feeType: feeType || 'flat',
        flatFeeCents: feeType === 'flat' ? (flatFeeCents || 500000) : null,
        percentOfAnnualComp: feeType === 'percent' ? (percentOfAnnualComp || 20) : null,
        netTermsDays: netTermsDays || 30,
        guaranteeDays: guaranteeDays || 30,
        ownershipWindowDays: ownershipWindowDays || 365,
        signedAt: new Date(),
        signedByUserId: session.user.id,
        signatureIp: clientIP,
        effectiveDate: new Date(),
        updatedAt: new Date()
      },
      create: {
        employerId: employer.id,
        status: 'signed',
        templateVersion: 'v1.0',
        feeType: feeType || 'flat',
        flatFeeCents: feeType === 'flat' ? (flatFeeCents || 500000) : null,
        percentOfAnnualComp: feeType === 'percent' ? (percentOfAnnualComp || 20) : null,
        netTermsDays: netTermsDays || 30,
        guaranteeDays: guaranteeDays || 30,
        ownershipWindowDays: ownershipWindowDays || 365,
        signedAt: new Date(),
        signedByUserId: session.user.id,
        signatureIp: clientIP,
        effectiveDate: new Date()
      }
    });

    // Update employer MSA status
    await prisma.employer.update({
      where: { id: employer.id },
      data: {
        msaStatus: 'signed',
        msaSignedAt: new Date()
      }
    });

    // TODO: Generate and store signed MSA PDF in blob storage
    // This would involve creating a PDF with the terms and signature details

    return NextResponse.json({ 
      data: msa,
      message: 'MSA signed successfully'
    });

  } catch (error) {
    console.error('Error in POST /api/employers/msa/sign:', error);
    return NextResponse.json({ error: 'Failed to sign MSA' }, { status: 500 });
  }
}
