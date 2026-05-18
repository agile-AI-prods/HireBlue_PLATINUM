import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session?.user?.id || session.user.role !== 'employer') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch employer data
        const employer = await prisma.employer.findUnique({
            where: { userId: session.user.id },
            include: {
                jobs: true
            }
        });

        if (!employer) {
            return NextResponse.json({ error: 'Employer not found' }, { status: 404 });
        }

        // Calculate profile completion sections
        const sections = [
            // Essential/Required sections
            {
                id: 'company-identity',
                title: 'Company Identity',
                description: 'Company name, industry, and basic details',
                completed: !!(employer.companyName && employer.industry && employer.location && employer.contactPerson && employer.phone),
                optional: false,
                route: '/employers-dashboard/onboarding',
                icon: '🏢',
                value: employer.companyName
            },
            {
                id: 'msa-agreement',
                title: 'Legal Agreement',
                description: 'Master Services Agreement signed',
                completed: !!(employer.msaStatus === 'signed'),
                optional: false,
                route: '/employers-dashboard/onboarding',
                icon: '📄',
                value: employer.msaStatus
            },
            {
                id: 'billing-setup',
                title: 'Billing Setup',
                description: 'Payment and billing information',
                completed: !!(employer.billingEmail),
                optional: false,
                route: '/employers-dashboard/onboarding',
                icon: '💳',
                value: employer.billingEmail
            },
            
            // Optional/Enhancement sections
            {
                id: 'company-description',
                title: 'Company Description',
                description: 'Detailed company overview and culture',
                completed: !!(employer.companyDescription && employer.companyDescription.length > 50),
                optional: true,
                route: '/employers-dashboard/company-profile',
                icon: '📝',
                value: employer.companyDescription
            },
            {
                id: 'company-logo',
                title: 'Company Logo',
                description: 'Upload your company logo',
                completed: !!(employer.companyLogo),
                optional: true,
                route: '/employers-dashboard/company-profile',
                icon: '🖼️',
                value: employer.companyLogo ? 'Logo uploaded' : 'No logo'
            },
            {
                id: 'social-media',
                title: 'Social Media Links',
                description: 'Connect your social media profiles',
                completed: !!(employer.socialLinkedIn || employer.socialTwitter || employer.socialFacebook || employer.socialInstagram || employer.socialYouTube),
                optional: true,
                route: '/employers-dashboard/company-profile',
                icon: '🔗',
                value: [employer.socialLinkedIn, employer.socialTwitter, employer.socialFacebook, employer.socialInstagram, employer.socialYouTube].filter(Boolean).length + ' profiles'
            },
            {
                id: 'company-details',
                title: 'Company Details',
                description: 'Founded year, size, and additional info',
                completed: !!(employer.foundedYear && employer.companySize && employer.website),
                optional: true,
                route: '/employers-dashboard/company-profile',
                icon: '📊',
                value: `${employer.foundedYear || 'N/A'} • ${employer.companySize || 'N/A'}`
            },
            {
                id: 'hiring-preferences',
                title: 'Hiring Preferences',
                description: 'Detailed hiring needs and preferences',
                completed: false, // Check if they have detailed hiring preferences
                optional: true,
                route: '/employers-dashboard/hiring-preferences',
                icon: '🎯',
                value: null
            },
            {
                id: 'first-job-posted',
                title: 'First Job Posted',
                description: 'Post your first job to attract candidates',
                completed: employer.jobs && employer.jobs.length > 0,
                optional: true,
                route: '/employers-dashboard/post-job/wizard',
                icon: '💼',
                value: employer.jobs?.length ? `${employer.jobs.length} jobs` : null
            }
        ];

        // Calculate completion percentages
        const requiredSections = sections.filter(s => !s.optional);
        const requiredCompleted = requiredSections.filter(s => s.completed).length;
        const coreProfileComplete = requiredCompleted === requiredSections.length;

        const allCompleted = sections.filter(s => s.completed).length;
        const overallCompletion = (allCompleted / sections.length) * 100;

        // Generate recommendations based on current state
        const recommendedNextSteps = [];

        if (!coreProfileComplete) {
            const incompleteSections = requiredSections.filter(s => !s.completed);
            if (incompleteSections.length > 0) {
                recommendedNextSteps.push(`Complete ${incompleteSections[0].title} to activate your account`);
            }
        } else {
            // Profile is complete, suggest next actions
            if (!sections.find(s => s.id === 'first-job-posted')?.completed) {
                recommendedNextSteps.push('Post your first job using the Smart Job Wizard');
            }
            if (!sections.find(s => s.id === 'company-description')?.completed) {
                recommendedNextSteps.push('Add a detailed company description to attract better candidates');
            }
            if (!sections.find(s => s.id === 'company-logo')?.completed) {
                recommendedNextSteps.push('Upload your company logo to build trust with candidates');
            }
            if (!sections.find(s => s.id === 'website-social')?.completed) {
                recommendedNextSteps.push('Add your website and social media links');
            }
        }

        const profileCompletionData = {
            coreProfileComplete,
            overallCompletion: Math.round(overallCompletion),
            sections,
            recommendedNextSteps
        };

        return NextResponse.json(profileCompletionData);

    } catch (error) {
        console.error('Error fetching profile completion:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
