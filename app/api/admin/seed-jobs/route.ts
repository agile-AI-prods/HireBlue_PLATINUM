import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/admin/seed-jobs
 * Create sample jobs for testing the matching system
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 401 }
      );
    }

    // Sample jobs with quadrant scores for testing
    const sampleJobs = [
      {
        title: 'Senior Electrician - Commercial Projects',
        trade: 'Electrician',
        industry: 'Construction',
        location: '77007', // Houston ZIP
        description: 'Seeking experienced electrician for large commercial projects. Must have strong problem-solving skills and ability to work independently.',
        salaryMin: 65000,
        salaryMax: 85000,
        payType: 'salary' as const,
        experienceLevel: 'Senior',
        urgencyLevel: 'immediate',
        commuteRadius: 30,
        shiftPatterns: ['Day Shift', 'Overtime Available'],
        certifications: ['Journeyman License', 'OSHA 30'],
        // High intrinsic (problem-solving), moderate growth, high stability, low switching
        qIntrinsic: 4.5,
        qGrowth: 3.2,
        qStability: 4.0,
        qSwitching: 2.5,
        status: 'active',
        postedAt: new Date(),
      },
      {
        title: 'HVAC Technician - Residential Service',
        trade: 'HVAC',
        industry: 'Service',
        location: '77024', // Houston ZIP
        description: 'Join our growing team! We value continuous learning and provide excellent training opportunities.',
        salaryMin: 55000,
        salaryMax: 75000,
        payType: 'salary' as const,
        experienceLevel: 'Mid-level',
        urgencyLevel: '30-days',
        commuteRadius: 25,
        shiftPatterns: ['Day Shift', 'On-call Rotation'],
        certifications: ['EPA Certification', 'NATE Certification'],
        // Moderate intrinsic, high growth, moderate stability, high switching
        qIntrinsic: 3.5,
        qGrowth: 4.2,
        qStability: 3.0,
        qSwitching: 4.0,
        status: 'active',
        postedAt: new Date(),
      },
      {
        title: 'CDL Driver - Local Delivery Routes',
        trade: 'CDL',
        industry: 'Transportation',
        location: '77056', // Houston ZIP
        description: 'Stable local routes with consistent schedule. Great for drivers who value work-life balance.',
        salaryMin: 50000,
        salaryMax: 65000,
        payType: 'salary' as const,
        experienceLevel: 'Entry-level',
        urgencyLevel: 'pipeline',
        commuteRadius: 20,
        shiftPatterns: ['Day Shift'],
        certifications: ['CDL Class A', 'Clean Driving Record'],
        // Low intrinsic, low growth, very high stability, very low switching
        qIntrinsic: 2.5,
        qGrowth: 2.0,
        qStability: 4.8,
        qSwitching: 1.5,
        status: 'active',
        postedAt: new Date(),
      },
      {
        title: 'Welder - Fabrication Shop',
        trade: 'Welder',
        industry: 'Manufacturing',
        location: '77379', // Houston ZIP
        description: 'Dynamic environment with varied projects. Perfect for welders who enjoy new challenges and skill development.',
        salaryMin: 60000,
        salaryMax: 80000,
        payType: 'salary' as const,
        experienceLevel: 'Mid-level',
        urgencyLevel: 'immediate',
        commuteRadius: 35,
        shiftPatterns: ['Day Shift', 'Evening Shift'],
        certifications: ['AWS D1.1', 'OSHA 10'],
        // High intrinsic, high growth, low stability, high switching
        qIntrinsic: 4.2,
        qGrowth: 4.5,
        qStability: 2.2,
        qSwitching: 4.3,
        status: 'active',
        postedAt: new Date(),
      },
      {
        title: 'Plumber - Emergency Services',
        trade: 'Plumber',
        industry: 'Service',
        location: '77494', // Houston ZIP
        description: 'Fast-paced emergency plumbing services. Great pay and variety of work. Must be adaptable and quick-thinking.',
        salaryMin: 70000,
        salaryMax: 95000,
        payType: 'salary' as const,
        experienceLevel: 'Senior',
        urgencyLevel: 'immediate',
        commuteRadius: 40,
        shiftPatterns: ['24/7 On-call', 'Flexible Schedule'],
        certifications: ['Master Plumber License', 'Backflow Certification'],
        // Very high intrinsic, moderate growth, low stability, very high switching
        qIntrinsic: 4.8,
        qGrowth: 3.0,
        qStability: 2.0,
        qSwitching: 4.7,
        status: 'active',
        postedAt: new Date(),
      },
    ];

    // Get the first employer to assign these jobs to
    const employer = await prisma.employer.findFirst();
    
    if (!employer) {
      return NextResponse.json(
        { error: 'No employers found. Please create an employer first.' },
        { status: 400 }
      );
    }

    // Create the jobs
    const createdJobs = [];
    for (const jobData of sampleJobs) {
      const job = await prisma.job.create({
        data: {
          ...jobData,
          employerId: employer.id,
        },
      });
      createdJobs.push(job);
    }

    return NextResponse.json({
      success: true,
      message: `Created ${createdJobs.length} sample jobs`,
      jobs: createdJobs.map(job => ({
        id: job.id,
        title: job.title,
        trade: job.trade,
        location: job.location,
        quadrants: {
          qIntrinsic: job.qIntrinsic,
          qGrowth: job.qGrowth,
          qStability: job.qStability,
          qSwitching: job.qSwitching,
        },
      })),
    });
  } catch (error) {
    console.error('Error creating sample jobs:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
