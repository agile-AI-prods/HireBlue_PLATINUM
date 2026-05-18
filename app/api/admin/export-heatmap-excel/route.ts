import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import * as XLSX from 'xlsx';

/**
 * POST /api/admin/export-heatmap-excel
 * Export heatmap data to Excel with multiple sheets and formatting
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || (session.user.role !== 'admin' && session.user.role !== 'recruiter')) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const body = await request.json();
        const {
            data,
            viewMode,
            filters,
            pivotData,
            summaryStats
        } = body;

        console.log(`🔄 Exporting heatmap to Excel - View: ${viewMode}, Records: ${data.length}`);

        // Create a new workbook
        const workbook = XLSX.utils.book_new();

        // Sheet 1: Raw Data
        const rawDataSheet = XLSX.utils.json_to_sheet(data.map((cell: any) => ({
            'Candidate Name': cell.candidateName,
            'Job Title': cell.jobTitle,
            'Employer': cell.employerName,
            'Match Score': cell.matchScore,
            'Trade': cell.trade,
            'Industry': cell.industry,
            'Location': cell.location,
            'Salary Range': cell.salaryRange,
            'Urgency': cell.urgency,
            'Motivation Alignment': cell.details.motivationAlignment,
            'Wage Alignment': cell.details.wageAlignment,
            'Commute Compatibility': cell.details.commuteCompatibility,
            'Shift Compatibility': cell.details.shiftCompatibility,
            'Certifications Bonus': cell.details.certificationsBonus,
            'Urgency Bonus': cell.details.urgencyBonus
        })));

        XLSX.utils.book_append_sheet(workbook, rawDataSheet, 'Raw Data');

        // Sheet 2: Pivot Table (if pivot mode)
        if (viewMode === 'pivot' && pivotData) {
            const pivotRows: any[] = [];
            Object.keys(pivotData).forEach(trade => {
                Object.keys(pivotData[trade]).forEach(industry => {
                    pivotRows.push({
                        Trade: trade,
                        Industry: industry,
                        'Average Score': pivotData[trade][industry].toFixed(2)
                    });
                });
            });

            const pivotSheet = XLSX.utils.json_to_sheet(pivotRows);
            XLSX.utils.book_append_sheet(workbook, pivotSheet, 'Pivot Table');
        }

        // Sheet 3: Summary Statistics (if summary mode)
        if (viewMode === 'summary' && summaryStats) {
            const summaryRows = [
                { Metric: 'Total Matches', Value: summaryStats.totalMatches },
                { Metric: 'Average Score', Value: summaryStats.avgScore.toFixed(2) + '%' },
                { Metric: 'High Quality Matches (80%+)', Value: summaryStats.highQualityMatches },
                { Metric: 'Quality Rate', Value: ((summaryStats.highQualityMatches / summaryStats.totalMatches) * 100).toFixed(2) + '%' },
                { Metric: '', Value: '' }, // Empty row
                { Metric: 'Score Distribution', Value: '' },
                ...Object.entries(summaryStats.scoreDistribution).map(([range, count]) => ({
                    Metric: `  ${range}%`,
                    Value: count
                })),
                { Metric: '', Value: '' }, // Empty row
                { Metric: 'By Trade', Value: '' },
                ...Object.entries(summaryStats.byTrade).map(([trade, data]: [string, any]) => ({
                    Metric: `  ${trade}`,
                    Value: `${data.count} matches, ${data.avgScore.toFixed(1)}% avg`
                }))
            ];

            const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
            XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
        }

        // Sheet 4: Filters Applied
        const filtersRows = [
            { Filter: 'Trades', Value: filters.trades.length > 0 ? filters.trades.join(', ') : 'All' },
            { Filter: 'Industries', Value: filters.industries.length > 0 ? filters.industries.join(', ') : 'All' },
            { Filter: 'Locations', Value: filters.locations.length > 0 ? filters.locations.join(', ') : 'All' },
            { Filter: 'Score Range', Value: `${filters.scoreRange[0]}% - ${filters.scoreRange[1]}%` },
            { Filter: 'Salary Range', Value: `$${filters.salaryRange[0].toLocaleString()} - $${filters.salaryRange[1].toLocaleString()}` },
            { Filter: 'Urgency Levels', Value: filters.urgencyLevels.length > 0 ? filters.urgencyLevels.join(', ') : 'All' },
            { Filter: 'Export Date', Value: new Date().toISOString() },
            { Filter: 'Export Mode', Value: viewMode },
            { Filter: 'Total Records', Value: data.length }
        ];

        const filtersSheet = XLSX.utils.json_to_sheet(filtersRows);
        XLSX.utils.book_append_sheet(workbook, filtersSheet, 'Export Info');

        // Sheet 5: Matrix View (if matrix mode and data is manageable)
        if (viewMode === 'matrix' && data.length <= 500) {
            // Create matrix structure
            const candidates = Array.from(new Set(data.map((cell: any) => cell.candidateName))).slice(0, 50);
            const jobs = Array.from(new Set(data.map((cell: any) => `${cell.jobTitle} (${cell.employerName})`))).slice(0, 20);

            const matrixData: any[] = [];

            // Header row
            const headerRow: any = { Candidate: 'Candidate / Job' };
            jobs.forEach(job => {
                headerRow[job as string] = job;
            });
            matrixData.push(headerRow);

            // Data rows
            candidates.forEach(candidateName => {
                const row: any = { Candidate: candidateName };
                jobs.forEach(job => {
                    const cell = data.find((c: any) => 
                        c.candidateName === candidateName && 
                        `${c.jobTitle} (${c.employerName})` === job
                    );
                    row[job as string] = cell ? cell.matchScore.toFixed(1) + '%' : '';
                });
                matrixData.push(row);
            });

            const matrixSheet = XLSX.utils.json_to_sheet(matrixData);
            XLSX.utils.book_append_sheet(workbook, matrixSheet, 'Matrix View');
        }

        // Generate Excel buffer
        const excelBuffer = XLSX.write(workbook, {
            type: 'buffer',
            bookType: 'xlsx',
            compression: true
        });

        // Set response headers for file download
        const fileName = `hireblue_heatmap_${viewMode}_${new Date().toISOString().split('T')[0]}.xlsx`;

        return new NextResponse(excelBuffer, {
            status: 200,
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': `attachment; filename="${fileName}"`,
                'Content-Length': excelBuffer.length.toString()
            }
        });

    } catch (error) {
        console.error('❌ Excel export failed:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to export heatmap to Excel',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
