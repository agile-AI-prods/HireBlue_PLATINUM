import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma, executeWithRetry } from '@/lib/prisma';

/**
 * POST /api/bulk/email
 * Send bulk emails to multiple candidates or employers
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || session.user.role !== 'recruiter') {
            return NextResponse.json({ error: 'Recruiter access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            recipients,
            emailType,
            subject,
            message,
            templateData = {},
            jobId
        } = body;

        if (!Array.isArray(recipients) || recipients.length === 0) {
            return NextResponse.json({ error: 'Recipients array is required' }, { status: 400 });
        }

        if (!emailType || !subject || !message) {
            return NextResponse.json({ error: 'Email type, subject, and message are required' }, { status: 400 });
        }

        console.log(`🔄 Sending bulk emails to ${recipients.length} recipients...`);

        const results = {
            successful: 0,
            failed: 0,
            errors: [] as string[],
            sentEmails: [] as any[]
        };

        // Get job details if provided
        let jobDetails = null;
        if (jobId) {
            jobDetails = await executeWithRetry(async () => {
                return await prisma.job.findUnique({
                    where: { id: jobId },
                    include: {
                        employer: { select: { companyName: true } }
                    }
                });
            });
        }

        // Process emails in batches to avoid overwhelming the email service
        const batchSize = 5;
        for (let i = 0; i < recipients.length; i += batchSize) {
            const batch = recipients.slice(i, i + batchSize);

            // Process batch in parallel
            const batchPromises = batch.map(async (recipientId: string) => {
                try {
                    // Get recipient details
                    const recipient = await executeWithRetry(async () => {
                        return await prisma.user.findUnique({
                            where: { id: recipientId },
                            include: {
                                candidate: true,
                                employer: true
                            }
                        });
                    });

                    if (!recipient) {
                        results.failed++;
                        results.errors.push(`Recipient ${recipientId} not found`);
                        return;
                    }

                    // Prepare email data
                    const emailData = {
                        to: recipient.email,
                        subject: personalizeText(subject, recipient, jobDetails, templateData),
                        message: personalizeText(message, recipient, jobDetails, templateData),
                        type: emailType,
                        recipientId: recipient.id,
                        senderId: session.user.id,
                        jobId: jobId || null
                    };

                    // Send email
                    const emailResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/notifications/send-email`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(emailData)
                    });

                    if (emailResponse.ok) {
                        results.successful++;
                        results.sentEmails.push({
                            recipientId: recipient.id,
                            recipientName: recipient.name || 'Unknown',
                            recipientEmail: recipient.email,
                            subject: emailData.subject,
                            sentAt: new Date()
                        });
                    } else {
                        const errorData = await emailResponse.json();
                        results.failed++;
                        results.errors.push(`Failed to send email to ${recipient.email}: ${errorData.error || 'Unknown error'}`);
                    }

                } catch (error) {
                    console.error('Failed to send email to recipient:', recipientId, error);
                    results.failed++;
                    results.errors.push(`Failed to send email to ${recipientId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
            });

            // Wait for batch to complete
            await Promise.all(batchPromises);

            // Add delay between batches to avoid rate limiting
            if (i + batchSize < recipients.length) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }

        console.log(`✅ Bulk email complete: ${results.successful} sent, ${results.failed} failed`);

        return NextResponse.json({
            success: true,
            message: `Sent ${results.successful} emails, ${results.failed} failed`,
            results
        });

    } catch (error) {
        console.error('❌ Bulk email failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to send bulk emails',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

/**
 * Personalize email text with recipient and job data
 */
function personalizeText(
    text: string,
    recipient: any,
    jobDetails: any = null,
    templateData: any = {}
): string {
    let personalizedText = text;

    // Replace recipient placeholders
    personalizedText = personalizedText.replace(/\{firstName\}/g, recipient.name?.split(' ')[0] || '');
    personalizedText = personalizedText.replace(/\{lastName\}/g, recipient.name?.split(' ').slice(1).join(' ') || '');
    personalizedText = personalizedText.replace(/\{fullName\}/g, recipient.name || '');
    personalizedText = personalizedText.replace(/\{email\}/g, recipient.email || '');

    // Replace candidate-specific placeholders
    if (recipient.candidate) {
        personalizedText = personalizedText.replace(/\{trade\}/g, 'Unknown'); // TODO: Get from AssessmentResponse
        personalizedText = personalizedText.replace(/\{location\}/g, recipient.candidate.location || '');
        personalizedText = personalizedText.replace(/\{experience\}/g, recipient.candidate.yearsExperience?.toString() || '');
    }

    // Replace employer-specific placeholders
    if (recipient.employer) {
        personalizedText = personalizedText.replace(/\{companyName\}/g, recipient.employer.companyName || '');
        personalizedText = personalizedText.replace(/\{industry\}/g, recipient.employer.industry || '');
    }

    // Replace job placeholders
    if (jobDetails) {
        personalizedText = personalizedText.replace(/\{jobTitle\}/g, jobDetails.title || '');
        personalizedText = personalizedText.replace(/\{jobCompany\}/g, jobDetails.employer?.companyName || '');
        personalizedText = personalizedText.replace(/\{jobLocation\}/g, jobDetails.location || '');
        personalizedText = personalizedText.replace(/\{jobTrade\}/g, jobDetails.trade || '');
    }

    // Replace custom template data
    Object.entries(templateData).forEach(([key, value]) => {
        const placeholder = new RegExp(`\\{${key}\\}`, 'g');
        personalizedText = personalizedText.replace(placeholder, String(value));
    });

    return personalizedText;
}
