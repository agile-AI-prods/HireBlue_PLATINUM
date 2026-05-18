import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    console.log('GET /api/employers - Session:', session);
    
    if (!session?.user?.id) {
      console.log('GET /api/employers - No session or user ID');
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
      where: { userId: session.user.id },
      include: {
        msa: true
      }
    });

    return NextResponse.json({ data: employer });
  } catch (error) {
    console.error('Error in GET /api/employers:', error);
    return NextResponse.json({ error: 'Failed to fetch employer data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    console.log('POST /api/employers - Session:', session);
    
    if (!session?.user?.id) {
      console.log('POST /api/employers - No session or user ID');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has employer role
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    console.log('POST /api/employers - User found:', user);
    console.log('POST /api/employers - Session user role:', session.user.role);

    if (user?.role !== 'employer') {
      console.log('POST /api/employers - Access denied. User role:', user?.role);
      return NextResponse.json({ error: 'Access denied. Employer role required.' }, { status: 403 });
    }

    const body = await request.json();
    console.log('POST /api/employers - Request body received');

    // Extract and validate the data
    const {
      companyName,
      companyDescription,
      contactPerson,
      contactTitle,
      phone,
      email,
      website,
      location,
      companySize,
      industry,
      companyLogo,
      foundedYear,
      country,
      city,
      completeAddress,
      latitude,
      longitude,
      socialLinkedIn,
      socialTwitter,
      socialFacebook,
      socialInstagram,
      socialYouTube,
      onboardingStep,
      onboardingComplete,
      profileCompletion,
      hiringLocations,
      shiftPatterns,
      commutePolicy,
      commuteRadius,
      interviewStages,
      interviewLength,
      responseSLA,
      senderName,
      replyToEmail,
      billingEmail,
      billingAddress,
      purchaseOrder,
      msaStatus,
      msaSignedAt
    } = body;

    const employer = await prisma.employer.upsert({
      where: { userId: session.user.id },
      update: {
        ...(companyName !== undefined && { companyName }),
        ...(companyDescription !== undefined && { companyDescription }),
        ...(contactPerson !== undefined && { contactPerson }),
        ...(contactTitle !== undefined && { contactTitle }),
        ...(phone !== undefined && { phone }),
        ...(email !== undefined && { email }),
        ...(website !== undefined && { website }),
        ...(location !== undefined && { location }),
        ...(companySize !== undefined && { companySize }),
        ...(industry !== undefined && { industry }),
        ...(companyLogo !== undefined && { companyLogo }),
        ...(foundedYear !== undefined && { foundedYear }),
        ...(country !== undefined && { country }),
        ...(city !== undefined && { city }),
        ...(completeAddress !== undefined && { completeAddress }),
        ...(latitude !== undefined && { latitude }),
        ...(longitude !== undefined && { longitude }),
        ...(socialLinkedIn !== undefined && { socialLinkedIn }),
        ...(socialTwitter !== undefined && { socialTwitter }),
        ...(socialFacebook !== undefined && { socialFacebook }),
        ...(socialInstagram !== undefined && { socialInstagram }),
        ...(socialYouTube !== undefined && { socialYouTube }),
        ...(onboardingStep !== undefined && { onboardingStep }),
        ...(onboardingComplete !== undefined && { onboardingComplete }),
        ...(profileCompletion !== undefined && { profileCompletion }),
        ...(hiringLocations !== undefined && { hiringLocations }),
        ...(shiftPatterns !== undefined && { shiftPatterns }),
        ...(commutePolicy !== undefined && { commutePolicy }),
        ...(commuteRadius !== undefined && { commuteRadius }),
        ...(interviewStages !== undefined && { interviewStages }),
        ...(interviewLength !== undefined && { interviewLength }),
        ...(responseSLA !== undefined && { responseSLA }),
        ...(senderName !== undefined && { senderName }),
        ...(replyToEmail !== undefined && { replyToEmail }),
        ...(billingEmail !== undefined && { billingEmail }),
        ...(billingAddress !== undefined && { billingAddress }),
        ...(purchaseOrder !== undefined && { purchaseOrder }),
        ...(msaStatus !== undefined && { msaStatus }),
        ...(msaSignedAt !== undefined && { msaSignedAt }),
        updatedAt: new Date()
      },
      create: {
        userId: session.user.id,
        companyName: companyName || 'New Company',
        companyDescription,
        contactPerson,
        contactTitle,
        phone,
        email,
        website,
        location,
        companySize: companySize || 'startup',
        industry: industry || 'technology',
        companyLogo,
        foundedYear: foundedYear || new Date().getFullYear(),
        country,
        city,
        completeAddress,
        latitude,
        longitude,
        socialLinkedIn,
        socialTwitter,
        socialFacebook,
        socialInstagram,
        socialYouTube,
        onboardingStep: onboardingStep || 1,
        onboardingComplete: onboardingComplete || false,
        profileCompletion: profileCompletion || 0,
        hiringLocations: hiringLocations || [],
        shiftPatterns: shiftPatterns || [],
        commutePolicy,
        commuteRadius,
        interviewStages: interviewStages || [],
        interviewLength,
        responseSLA,
        senderName,
        replyToEmail,
        billingEmail,
        billingAddress,
        purchaseOrder,
        msaStatus: msaStatus || 'pending'
      }
    });

    return NextResponse.json({ 
      data: employer,
      message: 'Employer profile updated successfully' 
    });
  } catch (error) {
    console.error('Error in POST /api/employers:', error);
    return NextResponse.json({ error: 'Failed to update employer profile' }, { status: 500 });
  }
}
