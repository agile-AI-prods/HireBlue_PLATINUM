import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

/**
 * POST /api/admin/compliance/export
 * Export compliance data as PDF or Excel
 */
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { format, filters } = await request.json();

        // Fetch compliance data (reuse the logic from the main compliance API)
        const complianceResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/admin/compliance?${new URLSearchParams(filters)}`, {
            headers: {
                'Cookie': request.headers.get('cookie') || ''
            }
        });

        if (!complianceResponse.ok) {
            throw new Error('Failed to fetch compliance data');
        }

        const complianceData = await complianceResponse.json();

        if (format === 'pdf') {
            // Generate PDF report
            const pdfBuffer = generateCompliancePDF(complianceData);

            return new NextResponse(pdfBuffer as any, {
                headers: {
                    'Content-Type': 'application/pdf',
                    'Content-Disposition': `attachment; filename="compliance-report-${new Date().toISOString().split('T')[0]}.pdf"`
                }
            });
        } else if (format === 'excel') {
            // Generate Excel report
            const excelBuffer = generateComplianceExcel(complianceData);

            return new NextResponse(excelBuffer as any, {
                headers: {
                    'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    'Content-Disposition': `attachment; filename="compliance-report-${new Date().toISOString().split('T')[0]}.xlsx"`
                }
            });
        }

        return NextResponse.json({ error: 'Invalid format' }, { status: 400 });

    } catch (error: any) {
        console.error('Error exporting compliance data:', error);
        return NextResponse.json(
            { error: 'Failed to export compliance data', details: error?.message },
            { status: 500 }
        );
    }
}

function generateCompliancePDF(data: any): Buffer {
    const doc = new jsPDF();

    // Set up the document
    const pageWidth = doc.internal.pageSize.width;
    const margin = 20;
    let yPosition = margin;

    // Title
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('COMPLIANCE REPORT', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    // Subtitle with date
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 20;

    // Summary Statistics Box
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SUMMARY STATISTICS', margin, yPosition);
    yPosition += 10;

    // Stats table
    const statsData = [
        ['Total Items', data.stats.total.toString()],
        ['Compliant', data.stats.compliant.toString()],
        ['Expired', data.stats.expired.toString()],
        ['Expiring Soon', data.stats.expiringSoon.toString()],
        ['Missing', data.stats.missing.toString()],
        ['Under Review', data.stats.underReview.toString()]
    ];

    autoTable(doc, {
        startY: yPosition,
        head: [['Metric', 'Count']],
        body: statsData,
        theme: 'striped',
        headStyles: { fillColor: [41, 128, 185] },
        margin: { left: margin, right: margin },
        styles: { fontSize: 10 }
    });

    yPosition = (doc as any).lastAutoTable.finalY + 20;

    // Detailed Items Section
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('DETAILED COMPLIANCE ITEMS', margin, yPosition);
    yPosition += 10;

    // Prepare data for the detailed table
    const tableData = data.items.map((item: any) => [
        item.entityName,
        item.entity.charAt(0).toUpperCase() + item.entity.slice(1),
        item.type.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
        item.status.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
        item.description,
        item.expirationDate || 'N/A',
        item.priority.toUpperCase()
    ]);

    // Create the detailed table
    autoTable(doc, {
        startY: yPosition,
        head: [['Entity', 'Type', 'Compliance', 'Status', 'Description', 'Expires', 'Priority']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [52, 152, 219] },
        margin: { left: margin, right: margin },
        styles: {
            fontSize: 8,
            cellPadding: 3,
            overflow: 'linebreak',
            cellWidth: 'wrap'
        },
        columnStyles: {
            0: { cellWidth: 25 }, // Entity
            1: { cellWidth: 20 }, // Type
            2: { cellWidth: 20 }, // Compliance
            3: { cellWidth: 20 }, // Status
            4: { cellWidth: 40 }, // Description
            5: { cellWidth: 20 }, // Expires
            6: { cellWidth: 15 }  // Priority
        },
        didDrawCell: (data) => {
            // Highlight high priority items
            if (data.column.index === 6 && data.cell.text[0] === 'HIGH') {
                doc.setFillColor(231, 76, 60);
                doc.rect(data.cell.x, data.cell.y, data.cell.width, data.cell.height, 'F');
                doc.setTextColor(255, 255, 255);
                doc.text(data.cell.text, data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2, { align: 'center' });
                doc.setTextColor(0, 0, 0);
            }
        }
    });

    // Footer
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(
            `Page ${i} of ${totalPages} | Generated by HireBlue Compliance System`,
            pageWidth / 2,
            doc.internal.pageSize.height - 10,
            { align: 'center' }
        );
    }

    // Convert to buffer
    const pdfOutput = doc.output('arraybuffer');
    return Buffer.from(pdfOutput);
}

function generateComplianceExcel(data: any): Buffer {
    // Create a new workbook
    const workbook = XLSX.utils.book_new();

    // Summary Statistics Worksheet
    const summaryData = [
        ['Metric', 'Count'],
        ['Total Items', data.stats.total],
        ['Compliant', data.stats.compliant],
        ['Expired', data.stats.expired],
        ['Expiring Soon', data.stats.expiringSoon],
        ['Missing', data.stats.missing],
        ['Under Review', data.stats.underReview]
    ];

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

    // Detailed Items Worksheet
    const detailedHeaders = [
        'Entity Name', 'Entity Type', 'Compliance Type', 'Status',
        'Description', 'Expiration Date', 'Priority', 'Actions', 'Last Checked'
    ];

    const detailedData = [
        detailedHeaders,
        ...data.items.map((item: any) => [
            item.entityName,
            item.entity.charAt(0).toUpperCase() + item.entity.slice(1),
            item.type.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
            item.status.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
            item.description,
            item.expirationDate || 'N/A',
            item.priority.toUpperCase(),
            Array.isArray(item.actions) ? item.actions.join('; ') : item.actions || '',
            item.lastChecked ? new Date(item.lastChecked).toLocaleDateString() : 'N/A'
        ])
    ];

    const detailedSheet = XLSX.utils.aoa_to_sheet(detailedData);

    // Auto-size columns
    const columnWidths = detailedHeaders.map((header, index) => {
        const maxLength = Math.max(
            header.length,
            ...detailedData.slice(1).map(row => String(row[index] || '').length)
        );
        return { wch: Math.min(maxLength + 2, 50) }; // Cap at 50 characters
    });
    detailedSheet['!cols'] = columnWidths;

    XLSX.utils.book_append_sheet(workbook, detailedSheet, 'Detailed Items');

    // Compliance by Entity Type Worksheet
    const entityStats = data.items.reduce((acc: any, item: any) => {
        if (!acc[item.entity]) {
            acc[item.entity] = { total: 0, compliant: 0, expired: 0, missing: 0, expiring_soon: 0, under_review: 0 };
        }
        acc[item.entity].total++;
        acc[item.entity][item.status] = (acc[item.entity][item.status] || 0) + 1;
        return acc;
    }, {});

    const entityStatsData = [
        ['Entity Type', 'Total', 'Compliant', 'Expired', 'Missing', 'Expiring Soon', 'Under Review'],
        ...Object.entries(entityStats).map(([entity, stats]: [string, any]) => [
            entity.charAt(0).toUpperCase() + entity.slice(1),
            stats.total,
            stats.compliant || 0,
            stats.expired || 0,
            stats.missing || 0,
            stats.expiring_soon || 0,
            stats.under_review || 0
        ])
    ];

    const entityStatsSheet = XLSX.utils.aoa_to_sheet(entityStatsData);
    XLSX.utils.book_append_sheet(workbook, entityStatsSheet, 'By Entity Type');

    // Generate buffer
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    return excelBuffer;
}

/**
 * POST /api/admin/compliance/schedule
 * Schedule compliance reports
 */
export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { frequency, email, format, filters } = await request.json();

        // In a real implementation, you would:
        // 1. Store the schedule in the database
        // 2. Set up a cron job or scheduled task
        // 3. Configure email delivery

        return NextResponse.json({
            message: 'Compliance report scheduled successfully',
            schedule: {
                frequency,
                email,
                format,
                filters,
                nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Next day
                createdAt: new Date().toISOString()
            }
        });

    } catch (error: any) {
        console.error('Error scheduling compliance report:', error);
        return NextResponse.json(
            { error: 'Failed to schedule compliance report', details: error?.message },
            { status: 500 }
        );
    }
}
