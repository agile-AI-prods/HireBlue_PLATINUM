import { NextResponse } from 'next/server';
import { prisma, connectWithRetry } from '@/lib/prisma';

export async function GET() {
  try {
    console.log('🔍 Testing database connection...');
    
    // Test basic connection
    await connectWithRetry(3);
    
    // Test a simple query
    const userCount = await prisma.user.count();
    const candidateCount = await prisma.candidate.count();
    const jobCount = await prisma.job.count();
    const matchCount = await prisma.matchScore.count();
    
    return NextResponse.json({
      status: 'success',
      message: 'Database connection successful',
      stats: {
        users: userCount,
        candidates: candidateCount,
        jobs: jobCount,
        matches: matchCount,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('❌ Database test failed:', error);
    
    return NextResponse.json({
      status: 'error',
      message: 'Database connection failed',
      error: {
        code: error.code,
        message: error.message,
        meta: error.meta,
      },
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}
