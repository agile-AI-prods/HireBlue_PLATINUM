import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { importFromExcel } from '@/lib/excel/bulkImportExport';

/**
 * POST /api/excel/import
 * Import data from Excel files with validation and error reporting
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id || !['admin', 'recruiter'].includes(session.user.role)) {
            return NextResponse.json({ error: 'Admin or recruiter access required' }, { status: 403 });
        }

        const formData = await request.formData();
        const file = formData.get('file') as File;
        const sheetType = formData.get('sheetType') as string;
        const validateOnly = formData.get('validateOnly') === 'true';
        const overwriteExisting = formData.get('overwriteExisting') === 'true';
        const skipFirstRow = formData.get('skipFirstRow') !== 'false';

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        if (!['candidates', 'employers', 'jobs', 'matchScores'].includes(sheetType)) {
            return NextResponse.json({ error: 'Invalid sheet type' }, { status: 400 });
        }

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        console.log(`📊 Excel import started: ${file.name} (${sheetType})`);

        // Import data
        const result = await importFromExcel(buffer, sheetType as any, {
            skipFirstRow,
            validateOnly,
            overwriteExisting,
            batchSize: 100,
        });

        // Log results
        console.log(`📊 Excel import completed:`, {
            totalRows: result.totalRows,
            successful: result.successfulImports,
            errors: result.errors.length,
            warnings: result.warnings.length,
            processingTime: `${result.processingTimeMs}ms`
        });

        return NextResponse.json({
            success: true,
            result,
            summary: {
                totalProcessed: result.totalRows,
                successfulImports: result.successfulImports,
                errorCount: result.errors.length,
                warningCount: result.warnings.length,
                processingTimeMs: result.processingTimeMs,
                validationOnly: validateOnly,
            }
        });

    } catch (error) {
        console.error('Excel import API error:', error);
        return NextResponse.json(
            { error: 'Failed to import Excel file', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
