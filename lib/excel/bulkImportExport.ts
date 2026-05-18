/**
 * Bulk Excel Import/Export System
 * Implements Excel sheet structure matching from HireBlue vision documents
 * Supports importing/exporting candidates, employers, and match data
 */

import * as XLSX from 'xlsx';
import { prisma } from '@/lib/prisma';
import { calculateMatchScore } from '@/lib/matching/calculateMatchScore';

export interface ExcelImportResult {
    totalRows: number;
    successfulImports: number;
    errors: ImportError[];
    warnings: string[];
    importedData: {
        candidates?: number;
        employers?: number;
        jobs?: number;
        matchScores?: number;
    };
    processingTimeMs: number;
}

export interface ImportError {
    row: number;
    field: string;
    value: any;
    error: string;
    severity: 'error' | 'warning';
}

export interface ExcelExportResult {
    filename: string;
    sheets: string[];
    totalRecords: number;
    fileSize: number;
    generatedAt: string;
}

// Excel sheet column mappings based on HireBlue_AllInOne_v14_PIVOT_HEATMAP.xls
export const EXCEL_COLUMN_MAPPINGS = {
    candidates: {
        'Candidate_ID': 'id',
        'First_Name': 'firstName',
        'Last_Name': 'lastName',
        'Trade': 'licenseType',
        'Shift': 'preferredShifts',
        'City': 'city',
        'State': 'state',
        'Zip': 'zipCode',
        'Q_Intrinsic_Avg_1to5': 'qIntrinsic',
        'Q_Growth_Avg_1to5': 'qGrowth',
        'Q_Stability_Avg_1to5': 'qStability',
        'Q_Switching_Avg_1to5': 'qSwitching',
        'Max_Commute_Miles': 'maxCommuteMiles',
        'License': 'licenseLevel',
        'Years_Experience': 'yearsExperience',
        'Wage_Expectation': 'expectedSalary',
        'Certifications': 'certifications',
        'Availability_StartDate': 'availabilityStartDate',
        'Availability_OT_Weekend': 'availabilityOTWeekend',
        'Soft_Skills': 'softSkills',
        'Work_History_Last2': 'workHistoryLast2',
        'Contact_Readiness': 'contactReadiness',
    },
    employers: {
        'Employer_ID': 'id',
        'Company_Name': 'companyName',
        'Industry': 'industry',
        'Shift_Structure': 'shiftStructure',
        'Trade_Needed': 'tradeNeeded',
        'City': 'city',
        'State': 'state',
        'Zip': 'zipCode',
        'Q_Intrinsic_Avg_1to5': 'qIntrinsic',
        'Q_Growth_Avg_1to5': 'qGrowth',
        'Q_Stability_Avg_1to5': 'qStability',
        'Q_Switching_Avg_1to5': 'qSwitching',
        'Pay_Range': 'payRange',
        'Benefits_Offered': 'benefitsOffered',
        'Urgency_Hire': 'urgencyHire',
        'Company_Size': 'companySize',
        'Avg_Tenure': 'avgTenure',
        'Safety_Rating': 'safetyRating',
        'Culture_Notes': 'cultureNotes',
        'Req_Volume': 'reqVolume',
    },
    jobs: {
        'Job_ID': 'id',
        'Employer_ID': 'employerId',
        'Job_Title': 'title',
        'Trade': 'trade',
        'Industry': 'industry',
        'City': 'city',
        'State': 'state',
        'Zip': 'zipCode',
        'Salary_Min': 'salaryMin',
        'Salary_Max': 'salaryMax',
        'Shift_Pattern': 'shiftPattern',
        'Required_Certifications': 'requiredCertifications',
        'Desired_Soft_Skills': 'desiredSoftSkills',
        'Min_Years_Experience': 'minYearsExperience',
        'Urgency_Level': 'urgencyLevel',
        'Status': 'status',
    },
    matchScores: {
        'Candidate_ID': 'candidateId',
        'Employer_ID': 'employerId',
        'Job_ID': 'jobId',
        'Overall_Score': 'overallScore',
        'Motivation_Alignment': 'motivationAlignment',
        'Wage_Alignment': 'wageAlignment',
        'Commute_Compatibility': 'commuteCompatibility',
        'Shift_Compatibility': 'shiftCompatibility',
        'Certifications_Bonus': 'certificationsBonus',
        'Urgency_Bonus': 'urgencyBonus',
        'Distance_Miles': 'distance',
        'Commute_Over_Limit': 'commuteOverLimit',
    }
};

/**
 * Import data from Excel file
 */
export async function importFromExcel(
    fileBuffer: Buffer,
    sheetType: 'candidates' | 'employers' | 'jobs' | 'matchScores',
    options: {
        skipFirstRow?: boolean;
        validateOnly?: boolean;
        batchSize?: number;
        overwriteExisting?: boolean;
    } = {}
): Promise<ExcelImportResult> {
    const startTime = Date.now();
    const result: ExcelImportResult = {
        totalRows: 0,
        successfulImports: 0,
        errors: [],
        warnings: [],
        importedData: {},
        processingTimeMs: 0,
    };

    try {
        // Parse Excel file
        const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Convert to JSON
        const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (rawData.length === 0) {
            throw new Error('Excel file is empty');
        }

        // Get headers and data rows
        const headers = rawData[0] as string[];
        const dataRows = options.skipFirstRow !== false ? rawData.slice(1) : rawData;
        result.totalRows = dataRows.length;

        // Get column mapping for this sheet type
        const columnMapping = EXCEL_COLUMN_MAPPINGS[sheetType];

        // Validate headers
        const missingRequiredColumns = validateHeaders(headers, columnMapping);
        if (missingRequiredColumns.length > 0) {
            result.warnings.push(`Missing columns: ${missingRequiredColumns.join(', ')}`);
        }

        // Process data in batches
        const batchSize = options.batchSize || 100;
        const batches = [];

        for (let i = 0; i < dataRows.length; i += batchSize) {
            batches.push(dataRows.slice(i, i + batchSize));
        }

        for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
            const batch = batches[batchIndex];

            for (let rowIndex = 0; rowIndex < batch.length; rowIndex++) {
                const globalRowIndex = batchIndex * batchSize + rowIndex + 1; // +1 for header
                const row = batch[rowIndex] as any[];

                try {
                    // Convert row to object using column mapping
                    const mappedData = mapRowToObject(row, headers, columnMapping);

                    // Validate data
                    const validationErrors = validateRowData(mappedData, sheetType, globalRowIndex);
                    if (validationErrors.length > 0) {
                        result.errors.push(...validationErrors);
                        continue;
                    }

                    // Import data if not validation-only mode
                    if (!options.validateOnly) {
                        await importSingleRecord(mappedData, sheetType, options.overwriteExisting);
                        result.successfulImports++;
                    }

                } catch (error) {
                    result.errors.push({
                        row: globalRowIndex,
                        field: 'general',
                        value: row,
                        error: error instanceof Error ? error.message : 'Unknown error',
                        severity: 'error'
                    });
                }
            }
        }

        // Update import counts
        result.importedData[sheetType] = result.successfulImports;
        result.processingTimeMs = Date.now() - startTime;

        return result;

    } catch (error) {
        result.errors.push({
            row: 0,
            field: 'file',
            value: null,
            error: error instanceof Error ? error.message : 'File processing error',
            severity: 'error'
        });
        result.processingTimeMs = Date.now() - startTime;
        return result;
    }
}

/**
 * Export data to Excel file
 */
export async function exportToExcel(
    exportType: 'candidates' | 'employers' | 'jobs' | 'matchScores' | 'all',
    filters: {
        trade?: string;
        industry?: string;
        location?: string;
        dateRange?: { start: Date; end: Date };
        includeInactive?: boolean;
    } = {}
): Promise<{ buffer: Buffer; result: ExcelExportResult }> {
    const startTime = Date.now();

    try {
        const workbook = XLSX.utils.book_new();
        let totalRecords = 0;
        const sheets: string[] = [];

        if (exportType === 'candidates' || exportType === 'all') {
            const candidatesData = await exportCandidatesData(filters);
            const candidatesSheet = createExcelSheet(candidatesData, 'candidates');
            XLSX.utils.book_append_sheet(workbook, candidatesSheet, 'Candidates_Table');
            sheets.push('Candidates_Table');
            totalRecords += candidatesData.length;
        }

        if (exportType === 'employers' || exportType === 'all') {
            const employersData = await exportEmployersData(filters);
            const employersSheet = createExcelSheet(employersData, 'employers');
            XLSX.utils.book_append_sheet(workbook, employersSheet, 'Employers_Table');
            sheets.push('Employers_Table');
            totalRecords += employersData.length;
        }

        if (exportType === 'jobs' || exportType === 'all') {
            const jobsData = await exportJobsData(filters);
            const jobsSheet = createExcelSheet(jobsData, 'jobs');
            XLSX.utils.book_append_sheet(workbook, jobsSheet, 'Jobs_Table');
            sheets.push('Jobs_Table');
            totalRecords += jobsData.length;
        }

        if (exportType === 'matchScores' || exportType === 'all') {
            const matchScoresData = await exportMatchScoresData(filters);
            const matchScoresSheet = createExcelSheet(matchScoresData, 'matchScores');
            XLSX.utils.book_append_sheet(workbook, matchScoresSheet, 'Match_Scores');
            sheets.push('Match_Scores');
            totalRecords += matchScoresData.length;
        }

        // Add configuration sheets for 'all' export
        if (exportType === 'all') {
            await addConfigurationSheets(workbook);
            sheets.push('Config_Match_Weights', 'Config_Quadrant_Weights');
        }

        // Generate Excel buffer
        const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

        const result: ExcelExportResult = {
            filename: `HireBlue_Export_${exportType}_${new Date().toISOString().split('T')[0]}.xlsx`,
            sheets,
            totalRecords,
            fileSize: buffer.length,
            generatedAt: new Date().toISOString(),
        };

        return { buffer, result };

    } catch (error) {
        console.error('Excel export error:', error);
        throw error;
    }
}

/**
 * Map Excel row to object using column mapping
 */
function mapRowToObject(row: any[], headers: string[], columnMapping: Record<string, string>): Record<string, any> {
    const mappedData: Record<string, any> = {};

    for (let i = 0; i < headers.length; i++) {
        const excelColumn = headers[i];
        const dbField = columnMapping[excelColumn];

        if (dbField && row[i] !== undefined && row[i] !== null && row[i] !== '') {
            mappedData[dbField] = parseExcelValue(row[i], dbField);
        }
    }

    return mappedData;
}

/**
 * Parse Excel cell value based on field type
 */
function parseExcelValue(value: any, fieldName: string): any {
    if (value === null || value === undefined || value === '') {
        return null;
    }

    // Numeric fields
    if (fieldName.includes('Score') || fieldName.includes('Miles') || fieldName.includes('Years') ||
        fieldName.includes('Salary') || fieldName.includes('qIntrinsic') || fieldName.includes('qGrowth') ||
        fieldName.includes('qStability') || fieldName.includes('qSwitching')) {
        const num = parseFloat(value);
        return isNaN(num) ? null : num;
    }

    // Boolean fields
    if (fieldName.includes('availabilityOTWeekend') || fieldName.includes('commuteOverLimit')) {
        if (typeof value === 'boolean') return value;
        const str = String(value).toLowerCase();
        return str === 'true' || str === 'yes' || str === '1';
    }

    // Array fields (comma-separated)
    if (fieldName === 'certifications' || fieldName === 'softSkills' || fieldName === 'preferredShifts' ||
        fieldName === 'requiredCertifications' || fieldName === 'desiredSoftSkills') {
        return String(value).split(',').map(item => item.trim()).filter(Boolean);
    }

    // Date fields
    if (fieldName.includes('Date')) {
        if (value instanceof Date) return value;
        const date = new Date(value);
        return isNaN(date.getTime()) ? null : date;
    }

    // String fields
    return String(value).trim();
}

/**
 * Validate row data
 */
function validateRowData(data: Record<string, any>, sheetType: string, rowIndex: number): ImportError[] {
    const errors: ImportError[] = [];

    // Required fields validation
    const requiredFields = getRequiredFields(sheetType);
    for (const field of requiredFields) {
        if (!data[field] || data[field] === null || data[field] === '') {
            errors.push({
                row: rowIndex,
                field,
                value: data[field],
                error: `Required field is missing or empty`,
                severity: 'error'
            });
        }
    }

    // Data type validation
    if (sheetType === 'candidates') {
        // Validate quadrant scores
        ['qIntrinsic', 'qGrowth', 'qStability', 'qSwitching'].forEach(field => {
            if (data[field] !== null && (data[field] < 1 || data[field] > 5)) {
                errors.push({
                    row: rowIndex,
                    field,
                    value: data[field],
                    error: 'Quadrant scores must be between 1 and 5',
                    severity: 'error'
                });
            }
        });

        // Validate commute miles
        if (data.maxCommuteMiles && (data.maxCommuteMiles < 0 || data.maxCommuteMiles > 200)) {
            errors.push({
                row: rowIndex,
                field: 'maxCommuteMiles',
                value: data.maxCommuteMiles,
                error: 'Max commute miles must be between 0 and 200',
                severity: 'warning'
            });
        }
    }

    return errors;
}

/**
 * Get required fields for each sheet type
 */
function getRequiredFields(sheetType: string): string[] {
    switch (sheetType) {
        case 'candidates':
            return ['firstName', 'lastName', 'licenseType'];
        case 'employers':
            return ['companyName', 'industry'];
        case 'jobs':
            return ['employerId', 'title', 'trade'];
        case 'matchScores':
            return ['candidateId', 'jobId', 'overallScore'];
        default:
            return [];
    }
}

/**
 * Import single record to database
 */
async function importSingleRecord(data: Record<string, any>, sheetType: string, overwrite: boolean = false): Promise<void> {
    switch (sheetType) {
        case 'candidates':
            await importCandidate(data, overwrite);
            break;
        case 'employers':
            await importEmployer(data, overwrite);
            break;
        case 'jobs':
            await importJob(data, overwrite);
            break;
        case 'matchScores':
            await importMatchScore(data, overwrite);
            break;
    }
}

/**
 * Import candidate record
 */
async function importCandidate(data: Record<string, any>, overwrite: boolean): Promise<void> {
    // Create user first
    const userData = {
        email: data.email || `candidate_${Date.now()}_${Math.random().toString(36).substr(2, 9)}@temp.com`,
        name: `${data.firstName} ${data.lastName}`,
        role: 'candidate',
    };

    const user = await prisma.user.create({
        data: userData
    });

    // Create candidate
    const candidateData = {
        userId: user.id,
        firstName: data.firstName,
        lastName: data.lastName,
        licenseType: data.licenseType,
        location: data.city && data.state ? `${data.city}, ${data.state}` : null,
        qIntrinsic: data.qIntrinsic,
        qGrowth: data.qGrowth,
        qStability: data.qStability,
        qSwitching: data.qSwitching,
        maxCommuteMiles: data.maxCommuteMiles,
        yearsExperience: data.yearsExperience,
        expectedSalaryMin: data.expectedSalary ? parseFloat(data.expectedSalary.split('-')[0]?.replace(/[^\d.]/g, '')) : null,
        expectedSalaryMax: data.expectedSalary ? parseFloat(data.expectedSalary.split('-')[1]?.replace(/[^\d.]/g, '')) : null,
        certifications: data.certifications || [],
        softSkills: data.softSkills || [],
        preferredShifts: data.preferredShifts || [],
        availabilityOTWeekend: data.availabilityOTWeekend,
        workHistoryLast2: data.workHistoryLast2,
        contactReadiness: data.contactReadiness,
        assessmentCompleted: !!(data.qIntrinsic && data.qGrowth && data.qStability && data.qSwitching),
    };

    await prisma.candidate.create({
        data: candidateData
    });
}

/**
 * Import employer record
 */
async function importEmployer(data: Record<string, any>, overwrite: boolean): Promise<void> {
    // Create user first
    const userData = {
        email: data.email || `employer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}@temp.com`,
        name: data.companyName,
        role: 'employer',
    };

    const user = await prisma.user.create({
        data: userData
    });

    // Create employer
    const employerData = {
        userId: user.id,
        companyName: data.companyName,
        industry: data.industry,
        location: data.city && data.state ? `${data.city}, ${data.state}` : null,
        qIntrinsic: data.qIntrinsic,
        qGrowth: data.qGrowth,
        qStability: data.qStability,
        qSwitching: data.qSwitching,
        companySize: data.companySize,
        description: data.cultureNotes,
        cultureAssessmentCompleted: !!(data.qIntrinsic && data.qGrowth && data.qStability && data.qSwitching),
    };

    await prisma.employer.create({
        data: employerData
    });
}

/**
 * Import job record
 */
async function importJob(data: Record<string, any>, overwrite: boolean): Promise<void> {
    const jobData = {
        employerId: data.employerId,
        title: data.title,
        trade: data.trade,
        industry: data.industry,
        location: data.city && data.state ? `${data.city}, ${data.state}` : null,
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
        shiftPattern: data.shiftPattern,
        requiredCertifications: data.requiredCertifications || [],
        desiredSoftSkills: data.desiredSoftSkills || [],
        minYearsExperience: data.minYearsExperience,
        urgencyLevel: data.urgencyLevel || 'medium',
        status: data.status || 'active',
    };

    await prisma.job.create({
        data: {
            title: jobData.title,
            trade: jobData.trade,
            industry: jobData.industry,
            location: jobData.location || '',
            salaryMin: jobData.salaryMin,
            salaryMax: jobData.salaryMax,
            shiftPatterns: Array.isArray(jobData.shiftPattern) ? jobData.shiftPattern : [jobData.shiftPattern].filter(Boolean),
            certifications: Array.isArray(jobData.requiredCertifications) ? jobData.requiredCertifications : [jobData.requiredCertifications].filter(Boolean),
            additionalRequirements: Array.isArray(jobData.desiredSoftSkills) ? jobData.desiredSoftSkills : [jobData.desiredSoftSkills].filter(Boolean),
            experienceLevel: jobData.minYearsExperience?.toString(),
            urgencyLevel: jobData.urgencyLevel,
            employer: {
                connect: { id: jobData.employerId }
            }
        }
    });
}

/**
 * Import match score record
 */
async function importMatchScore(data: Record<string, any>, overwrite: boolean): Promise<void> {
    const matchScoreData = {
        candidateId: data.candidateId,
        jobId: data.jobId,
        overallScore: data.overallScore,
        motivationAlignment: data.motivationAlignment || 0,
        wageAlignment: data.wageAlignment || 0,
        commuteCompatibility: data.commuteCompatibility || 0,
        shiftCompatibility: data.shiftCompatibility || 0,
        certificationsBonus: data.certificationsBonus || 0,
        urgencyBonus: data.urgencyBonus || 0,
        distance: data.distance,
        commuteOverLimit: data.commuteOverLimit || false,
        strengths: [],
        gaps: [],
        recommendations: [],
    };

    if (overwrite) {
        await prisma.matchScore.upsert({
            where: {
                candidateId_jobId: {
                    candidateId: data.candidateId,
                    jobId: data.jobId,
                }
            },
            create: matchScoreData,
            update: matchScoreData,
        });
    } else {
        await prisma.matchScore.create({
            data: matchScoreData
        });
    }
}

/**
 * Export candidates data
 */
async function exportCandidatesData(filters: any): Promise<any[]> {
    const candidates = await prisma.candidate.findMany({
        include: {
            user: { select: { name: true, email: true } }
        },
        where: {
            ...(filters.trade && { licenseType: filters.trade }),
            ...(filters.location && { location: { contains: filters.location, mode: 'insensitive' } }),
        }
    });

    return candidates.map(candidate => ({
        Candidate_ID: candidate.id,
        First_Name: candidate.firstName,
        Last_Name: candidate.lastName,
        Trade: candidate.licenseType,
        City: candidate.location?.split(',')[0]?.trim(),
        State: candidate.location?.split(',')[1]?.trim(),
        Q_Intrinsic_Avg_1to5: candidate.qIntrinsic,
        Q_Growth_Avg_1to5: candidate.qGrowth,
        Q_Stability_Avg_1to5: candidate.qStability,
        Q_Switching_Avg_1to5: candidate.qSwitching,
        Max_Commute_Miles: candidate.maxCommuteMiles,
        Years_Experience: candidate.yearsExperience,
        Wage_Expectation: candidate.expectedSalaryMin && candidate.expectedSalaryMax
            ? `$${candidate.expectedSalaryMin}-$${candidate.expectedSalaryMax}`
            : null,
        Certifications: candidate.certifications?.join(', '),
        Soft_Skills: candidate.softSkills?.join(', '),
        Contact_Readiness: candidate.contactReadiness,
    }));
}

/**
 * Export employers data
 */
async function exportEmployersData(filters: any): Promise<any[]> {
    const employers = await prisma.employer.findMany({
        include: {
            user: { select: { name: true, email: true } }
        },
        where: {
            ...(filters.industry && { industry: { contains: filters.industry, mode: 'insensitive' } }),
        }
    });

    return employers.map(employer => ({
        Employer_ID: employer.id,
        Company_Name: employer.companyName,
        Industry: employer.industry,
        City: employer.location?.split(',')[0]?.trim(),
        State: employer.location?.split(',')[1]?.trim(),
        Q_Intrinsic_Avg_1to5: employer.qIntrinsic,
        Q_Growth_Avg_1to5: employer.qGrowth,
        Q_Stability_Avg_1to5: employer.qStability,
        Q_Switching_Avg_1to5: employer.qSwitching,
        Company_Size: employer.companySize,
        Culture_Notes: employer.companyDescription || '',
    }));
}

/**
 * Export jobs data
 */
async function exportJobsData(filters: any): Promise<any[]> {
    const jobs = await prisma.job.findMany({
        include: {
            employer: { select: { companyName: true, industry: true } }
        },
        where: {
            ...(filters.trade && { trade: filters.trade }),
            ...(filters.industry && { employer: { industry: { contains: filters.industry, mode: 'insensitive' } } }),
        }
    });

    return jobs.map(job => ({
        Job_ID: job.id,
        Employer_ID: job.employerId,
        Job_Title: job.title,
        Trade: job.trade,
        Industry: job.employer?.industry,
        City: job.location?.split(',')[0]?.trim(),
        State: job.location?.split(',')[1]?.trim(),
        Salary_Min: job.salaryMin,
        Salary_Max: job.salaryMax,
        Required_Certifications: Array.isArray(job.certifications) ? job.certifications.join(', ') : '',
        Urgency_Level: job.urgencyLevel,
        Status: job.status,
    }));
}

/**
 * Export match scores data
 */
async function exportMatchScoresData(filters: any): Promise<any[]> {
    const matchScores = await prisma.matchScore.findMany({
        include: {
            candidate: { select: { firstName: true, lastName: true, licenseType: true } },
            job: {
                select: {
                    title: true,
                    trade: true,
                    employer: { select: { companyName: true, industry: true } }
                }
            }
        }
    });

    return matchScores.map(match => ({
        Candidate_ID: match.candidateId,
        Job_ID: match.jobId,
        Candidate_Name: `${match.candidate.firstName} ${match.candidate.lastName}`,
        Job_Title: match.job.title,
        Company_Name: match.job.employer?.companyName,
        Trade: match.candidate.licenseType,
        Industry: match.job.employer?.industry,
        Overall_Score: parseFloat(match.overallScore.toString()),
        Motivation_Alignment: parseFloat(match.motivationAlignment.toString()),
        Wage_Alignment: parseFloat(match.wageAlignment.toString()),
        Commute_Compatibility: parseFloat(match.commuteCompatibility.toString()),
        Shift_Compatibility: parseFloat(match.shiftCompatibility.toString()),
        Distance_Miles: match.distanceMiles ? parseFloat(match.distanceMiles.toString()) : null,
        Commute_Over_Limit: match.commuteOverLimit,
    }));
}

/**
 * Create Excel worksheet from data
 */
function createExcelSheet(data: any[], sheetType: string): XLSX.WorkSheet {
    if (data.length === 0) {
        return XLSX.utils.aoa_to_sheet([['No data available']]);
    }

    const worksheet = XLSX.utils.json_to_sheet(data);

    // Set column widths
    const colWidths = Object.keys(data[0]).map(key => ({
        wch: Math.max(key.length, 15)
    }));
    worksheet['!cols'] = colWidths;

    return worksheet;
}

/**
 * Add configuration sheets to workbook
 */
async function addConfigurationSheets(workbook: XLSX.WorkBook): Promise<void> {
    // Add match weights configuration
    const matchWeights = [
        { Key: 'Motivation_Align_Wt', Default_Weight: 0.45, Notes: 'Quadrant alignment composite weight' },
        { Key: 'Wage_Wt', Default_Weight: 0.20, Notes: 'Wage alignment weight' },
        { Key: 'Commute_Wt', Default_Weight: 0.15, Notes: 'Distance/commute weight' },
        { Key: 'Shift_Wt', Default_Weight: 0.10, Notes: 'Shift compatibility weight' },
        { Key: 'Certs_Soft_Wt', Default_Weight: 0.05, Notes: 'Certifications + soft skills bonus weight' },
        { Key: 'Urgency_Wt', Default_Weight: 0.05, Notes: 'Employer urgency weight' },
    ];

    const matchWeightsSheet = XLSX.utils.json_to_sheet(matchWeights);
    XLSX.utils.book_append_sheet(workbook, matchWeightsSheet, 'Config_Match_Weights');

    // Add quadrant weights configuration
    const quadrantWeights = [
        { Quadrant: 'Intrinsic', Weight_Default: 0.30 },
        { Quadrant: 'Growth', Weight_Default: 0.25 },
        { Quadrant: 'Stability', Weight_Default: 0.30 },
        { Quadrant: 'Switching', Weight_Default: 0.15 },
    ];

    const quadrantWeightsSheet = XLSX.utils.json_to_sheet(quadrantWeights);
    XLSX.utils.book_append_sheet(workbook, quadrantWeightsSheet, 'Config_Quadrant_Weights');
}

/**
 * Validate Excel headers against expected columns
 */
function validateHeaders(headers: string[], columnMapping: Record<string, string>): string[] {
    const expectedColumns = Object.keys(columnMapping);
    const missingColumns = expectedColumns.filter(col => !headers.includes(col));
    return missingColumns;
}
