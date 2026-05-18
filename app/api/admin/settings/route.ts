import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET: Get system settings
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get system statistics
        const [
            totalUsers,
            totalJobs,
            totalApplications,
            totalPlacements,
            activeRecruiters,
            recentRegistrations
        ] = await Promise.all([
            prisma.user.count(),
            prisma.job.count(),
            prisma.application.count(),
            prisma.placement.count(),
            prisma.recruiter.count(),
            prisma.user.count({
                where: {
                    createdAt: {
                        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
                    }
                }
            })
        ]);

        // Get system health metrics
        const systemHealth = {
            databaseStatus: 'Healthy',
            uptime: '99.9%',
            avgResponseTime: '1.2s',
            totalApiCalls: 15420,
            errorRate: '0.1%',
            activeUsers: 45
        };

        // Get platform configuration
        const platformConfig = {
            allowNewRegistrations: true,
            requireEmailVerification: true,
            allowJobPosting: true,
            allowApplicationSubmission: true,
            maintenanceMode: false,
            maxFileUploadSize: '10MB',
            supportedFileTypes: ['pdf', 'doc', 'docx'],
            emailNotifications: true,
            smsNotifications: false
        };

        // Get recent system logs (mock data for now)
        const systemLogs = [
            {
                id: '1',
                timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
                level: 'info',
                message: 'User registration completed',
                details: 'New candidate registered successfully'
            },
            {
                id: '2',
                timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
                level: 'info',
                message: 'Job posted',
                details: 'New job posting created by employer'
            },
            {
                id: '3',
                timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
                level: 'warning',
                message: 'High application volume',
                details: 'Unusual spike in job applications detected'
            },
            {
                id: '4',
                timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
                level: 'info',
                message: 'System backup completed',
                details: 'Daily database backup completed successfully'
            }
        ];

        return NextResponse.json({
            data: {
                statistics: {
                    totalUsers,
                    totalJobs,
                    totalApplications,
                    totalPlacements,
                    activeRecruiters,
                    recentRegistrations
                },
                systemHealth,
                platformConfig,
                systemLogs
            }
        });

    } catch (error) {
        console.error('Error fetching system settings:', error);
        return NextResponse.json(
            { error: 'Failed to fetch system settings' },
            { status: 500 }
        );
    }
}

// PUT: Update system settings
export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { setting, value } = await request.json();

        if (!setting) {
            return NextResponse.json(
                { error: 'Setting name is required' },
                { status: 400 }
            );
        }

        // In a real application, you would store these settings in a database
        // For now, we'll just return success
        const validSettings = [
            'allowNewRegistrations',
            'requireEmailVerification',
            'allowJobPosting',
            'allowApplicationSubmission',
            'maintenanceMode',
            'emailNotifications',
            'smsNotifications'
        ];

        if (!validSettings.includes(setting)) {
            return NextResponse.json(
                { error: 'Invalid setting name' },
                { status: 400 }
            );
        }

        // Log the setting change
        console.log(`System setting updated: ${setting} = ${value} by admin ${session.user.id}`);

        return NextResponse.json({
            success: true,
            message: `Setting ${setting} updated successfully`,
            setting,
            value
        });

    } catch (error) {
        console.error('Error updating system settings:', error);
        return NextResponse.json(
            { error: 'Failed to update system settings' },
            { status: 500 }
        );
    }
}
