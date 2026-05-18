import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { exportToExcel } from '@/lib/excel/bulkImportExport';

/**
 * GET /api/excel/export
 * Export data to Excel files matching HireBlue Excel vision structure
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || !['admin', 'recruiter'].includes(session.user.role)) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);

        // Export parameters
        const exportType = searchParams.get('type') || 'all';
        const trade = searchParams.get('trade');
        const industry = searchParams.get('industry');
        const location = searchParams.get('location');
        const includeInactive = searchParams.get('includeInactive') === 'true';

        // Date range filters
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const dateRange = startDate && endDate ? {
            start: new Date(startDate),
            end: new Date(endDate)
        } : undefined;

        if (!['candidates', 'employers', 'jobs', 'matchScores', 'all'].includes(exportType)) {
            return NextResponse.json({ error: 'Invalid export type' }, { status: 400 });
        }

        console.log(`📊 Excel export started: ${exportType}`, {
            trade, industry, location, includeInactive, dateRange
        });

        // Export data
        const { buffer, result } = await exportToExcel(exportType as any, {
            trade: trade || undefined,
            industry: industry || undefined,
            location: location || undefined,
            dateRange,
            includeInactive,
        });

        console.log(`📊 Excel export completed:`, {
            filename: result.filename,
            sheets: result.sheets.length,
            totalRecords: result.totalRecords,
            fileSize: `${Math.round(result.fileSize / 1024)}KB`
        });

        // Set response headers for file download
        const headers = new Headers();
        headers.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        headers.set('Content-Disposition', `attachment; filename="${result.filename}"`);
        headers.set('Content-Length', buffer.length.toString());

        // Add custom headers with export metadata
        headers.set('X-Export-Records', result.totalRecords.toString());
        headers.set('X-Export-Sheets', result.sheets.join(','));
        headers.set('X-Export-Generated', result.generatedAt);

        return new NextResponse(new Uint8Array(buffer), {
            status: 200,
            headers,
        });

    } catch (error) {
        console.error('Excel export API error:', error);
        return NextResponse.json(
            { error: 'Failed to export Excel file', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
