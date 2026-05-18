import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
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

    const url = new URL(request.url);
    const searchParams = url.searchParams;

    // Extract search parameters
    const keywords = searchParams.get('keywords') || '';
    const location = searchParams.get('location') || '';
    const licenseType = searchParams.get('licenseType') || '';
    const licenseState = searchParams.get('licenseState') || '';
    const experienceLevel = searchParams.get('experienceLevel') || '';
    const salaryMin = parseInt(searchParams.get('salaryMin') || '0');
    const salaryMax = parseInt(searchParams.get('salaryMax') || '999999');
    const ageRange = searchParams.get('ageRange') || '';
    const verified = searchParams.get('verified') === 'true';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');

    // Build where conditions
    const whereConditions: any = {
      AND: []
    };

    // Keywords search (in title, about, or skills)
    if (keywords) {
      whereConditions.AND.push({
        OR: [
          { title: { contains: keywords, mode: 'insensitive' } },
          { about: { contains: keywords, mode: 'insensitive' } },
          { 
            skills: { 
              some: { 
                name: { contains: keywords, mode: 'insensitive' } 
              } 
            } 
          }
        ]
      });
    }

    // Location filter
    if (location) {
      whereConditions.AND.push({
        location: { contains: location, mode: 'insensitive' }
      });
    }

    // License type filter
    if (licenseType) {
      whereConditions.AND.push({
        licenseType: { equals: licenseType }
      });
    }

    // License state filter
    if (licenseState) {
      whereConditions.AND.push({
        licenseState: { equals: licenseState }
      });
    }

    // Experience level filter
    if (experienceLevel) {
      whereConditions.AND.push({
        experienceLevel: { equals: experienceLevel }
      });
    }

    // Age range filter
    if (ageRange) {
      whereConditions.AND.push({
        ageRange: { equals: ageRange }
      });
    }

    // Verified filter
    if (verified) {
      whereConditions.AND.push({
        isVerified: true
      });
    }

    // Salary range filter (if expected salary is within range)
    if (salaryMin > 0 || salaryMax < 999999) {
      whereConditions.AND.push({
        OR: [
          {
            expectedSalaryMin: {
              gte: salaryMin,
              lte: salaryMax
            }
          },
          {
            expectedSalaryMax: {
              gte: salaryMin,
              lte: salaryMax
            }
          },
          {
            AND: [
              { expectedSalaryMin: { lte: salaryMin } },
              { expectedSalaryMax: { gte: salaryMax } }
            ]
          }
        ]
      });
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get total count
    const totalCount = await prisma.candidate.count({
      where: whereConditions.AND.length > 0 ? whereConditions : {}
    });

    // Get candidates with related data
    const candidates = await prisma.candidate.findMany({
      where: whereConditions.AND.length > 0 ? whereConditions : {},
      include: {
        skills: {
          select: {
            name: true
          }
        },
        user: {
          select: {
            email: true
          }
        }
      },
      orderBy: [
        { isVerified: 'desc' },
        { profileCompletion: 'desc' },
        { overallFitScore: 'desc' },
        { updatedAt: 'desc' }
      ],
      skip,
      take: limit
    });

    // Format candidates for response
    const formattedCandidates = candidates.map(candidate => ({
      id: candidate.id,
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      title: candidate.title,
      location: candidate.location,
      about: candidate.about,
      licenseType: candidate.licenseType,
      licenseState: candidate.licenseState,
      experienceLevel: candidate.experienceLevel,
      expectedSalaryRange: candidate.expectedSalaryRange,
      languages: candidate.languages,
      profileImage: candidate.profileImage,
      isVerified: candidate.isVerified,
      overallFitScore: candidate.overallFitScore,
      profileCompletion: candidate.profileCompletion,
      ageRange: candidate.ageRange,
      skills: candidate.skills,
      email: candidate.user?.email // Include for contact purposes
    }));

    return NextResponse.json({
      data: {
        candidates: formattedCandidates,
        totalCount,
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit),
        hasNextPage: page < Math.ceil(totalCount / limit),
        hasPrevPage: page > 1
      }
    });

  } catch (error) {
    console.error('Error in GET /api/recruiters/candidate-search:', error);
    return NextResponse.json({ error: 'Failed to search candidates' }, { status: 500 });
  }
}
