import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'

// Basic employer search by q= keyword across title, about, languages, skills
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const q = (searchParams.get('q') || '').trim()

    const where: Prisma.CandidateWhereInput | undefined = q
      ? {
          OR: [
            { title: { contains: q, mode: Prisma.QueryMode.insensitive } },
            { about: { contains: q, mode: Prisma.QueryMode.insensitive } },
            { languages: { hasSome: [q] } },
            { skills: { some: { OR: [
              { name: { contains: q, mode: Prisma.QueryMode.insensitive } },
              { category: { contains: q, mode: Prisma.QueryMode.insensitive } },
              { level: { contains: q, mode: Prisma.QueryMode.insensitive } },
            ] } } },
          ],
        }
      : undefined

    const candidates = await prisma.candidate.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        title: true,
        about: true,
        languages: true,
        experienceLevel: true,
        expectedSalaryMin: true,
        expectedSalaryMax: true,
        expectedSalaryType: true,
        // Fit scoring results
        intrinsicDriveScore: true,
        socialFulfillmentScore: true,
        stabilityScore: true,
        growthValuesScore: true,
        switchingIntentScore: true,
        overallFitScore: true,
        readinessTier: true,
        skills: true,
        documents: {
          where: { documentType: 'resume' },
          take: 1,
          select: { fileUrl: true, fileName: true },
        },
      },
      take: 50,
      orderBy: { updatedAt: 'desc' },
    })

    const results = candidates.map((c) => ({
      id: c.id,
      name: `${c.firstName} ${c.lastName}`.trim(),
      title: c.title,
      about: c.about,
      languages: c.languages,
      experienceLevel: c.experienceLevel,
      expectedSalaryMin: c.expectedSalaryMin,
      expectedSalaryMax: c.expectedSalaryMax,
      expectedSalaryType: c.expectedSalaryType,
      // Fit scores for employer filtering and sorting
      fitScores: {
        intrinsicDrive: c.intrinsicDriveScore,
        socialFulfillment: c.socialFulfillmentScore,
        stability: c.stabilityScore,
        growthValues: c.growthValuesScore,
        switchingIntent: c.switchingIntentScore,
        overall: c.overallFitScore,
      },
      readinessTier: c.readinessTier,
      skills: c.skills,
      resumeUrl: c.documents?.[0]?.fileUrl || null,
      resumeFileName: c.documents?.[0]?.fileName || null,
    }))

    return NextResponse.json({ data: results })
  } catch (e) {
    console.error('Search failed:', e)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}


