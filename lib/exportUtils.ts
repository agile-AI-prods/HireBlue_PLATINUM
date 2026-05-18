import jsPDF from 'jspdf';
import 'jspdf-autotable';

// CSV Export Utilities
export const exportToCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  // Get headers from the first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(','), // Header row
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Escape commas and quotes in CSV
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value || '';
      }).join(',')
    )
  ].join('\n');

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// PDF Export Utilities
export const exportToPDF = (data: any[], title: string, filename: string) => {
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(20);
  doc.text(title, 20, 20);
  
  // Add generation date
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);
  
  // Get headers from the first object
  const headers = Object.keys(data[0]);
  
  // Prepare table data
  const tableData = data.map(row => 
    headers.map(header => {
      const value = row[header];
      if (value === null || value === undefined) return '';
      if (typeof value === 'object') return JSON.stringify(value);
      return String(value);
    })
  );

  // Add table
  (doc as any).autoTable({
    head: [headers],
    body: tableData,
    startY: 40,
    theme: 'striped',
    styles: {
      fontSize: 8,
      cellPadding: 2
    },
    headStyles: {
      fillColor: [59, 130, 246], // Blue color
      textColor: 255
    }
  });

  // Save the PDF
  doc.save(`${filename}.pdf`);
};

// Excel Export (using CSV format with .xlsx extension)
export const exportToExcel = (data: any[], filename: string) => {
  // For now, we'll use CSV format with .xlsx extension
  // In a full implementation, you'd use a library like SheetJS
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  const headers = Object.keys(data[0]);
  
  // Create tab-separated values for better Excel compatibility
  const tsvContent = [
    headers.join('\t'), // Header row
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        if (typeof value === 'string' && value.includes('\t')) {
          return `"${value}"`;
        }
        return value;
      }).join('\t')
    )
  ].join('\n');

  const blob = new Blob([tsvContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.xlsx`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// JSON Export
export const exportToJSON = (data: any[], filename: string) => {
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  const jsonContent = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.json`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Performance Report Export
export const exportPerformanceReport = (performanceData: any, recruiterName: string) => {
  const reportData = {
    recruiter: recruiterName,
    generatedAt: new Date().toISOString(),
    summary: {
      totalIntroductions: performanceData.totalIntroductions,
      totalPlacements: performanceData.totalPlacements,
      conversionRate: performanceData.conversionRate,
      totalRevenue: performanceData.totalRevenue,
      avgTimeToPlacement: performanceData.avgTimeToPlacement
    },
    monthlyStats: performanceData.monthlyStats,
    topLicenseTypes: performanceData.topLicenseTypes
  };

  const filename = `performance-report-${recruiterName.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}`;
  
  // Export as both PDF and JSON
  exportToPDF([reportData.summary], `Performance Report - ${recruiterName}`, filename);
  exportToJSON([reportData], filename);
};

// Pipeline Report Export
export const exportPipelineReport = (pipelineData: any[]) => {
  const formattedData = pipelineData.map(item => ({
    'Candidate Name': item.candidateName,
    'Candidate Title': item.candidateTitle,
    'Company': item.companyName,
    'Status': item.status,
    'Days in Pipeline': item.daysInPipeline,
    'Priority': item.priority,
    'Introduced At': new Date(item.introducedAt).toLocaleDateString(),
    'Next Action': item.nextAction
  }));

  const filename = `pipeline-report-${new Date().toISOString().split('T')[0]}`;
  
  return {
    csv: () => exportToCSV(formattedData, filename),
    pdf: () => exportToPDF(formattedData, 'Pipeline Report', filename),
    excel: () => exportToExcel(formattedData, filename),
    json: () => exportToJSON(formattedData, filename)
  };
};

// Placements Report Export
export const exportPlacementsReport = (placementsData: any[]) => {
  const formattedData = placementsData.map(item => ({
    'Candidate Name': item.candidateName,
    'Position': item.position,
    'Company': item.companyName,
    'Start Date': new Date(item.startDate).toLocaleDateString(),
    'Annual Compensation': `$${item.annualCompensation.toLocaleString()}`,
    'Fee Amount': `$${item.feeAmount.toLocaleString()}`,
    'Fee Percentage': `${item.feePercentage}%`,
    'Status': item.status,
    'Invoice Status': item.invoiceStatus,
    'Placed At': new Date(item.placedAt).toLocaleDateString()
  }));

  const filename = `placements-report-${new Date().toISOString().split('T')[0]}`;
  
  return {
    csv: () => exportToCSV(formattedData, filename),
    pdf: () => exportToPDF(formattedData, 'Placements Report', filename),
    excel: () => exportToExcel(formattedData, filename),
    json: () => exportToJSON(formattedData, filename)
  };
};

// Candidates Report Export
export const exportCandidatesReport = (candidatesData: any[]) => {
  const formattedData = candidatesData.map(item => ({
    'Name': `${item.firstName} ${item.lastName}`,
    'Title': item.title,
    'Location': item.location,
    'License Type': item.licenseType,
    'License State': item.licenseState,
    'Experience Level': item.experienceLevel,
    'Expected Salary': item.expectedSalaryRange,
    'Fit Score': item.overallFitScore || 'N/A',
    'Profile Completion': `${item.profileCompletion}%`,
    'Verified': item.isVerified ? 'Yes' : 'No'
  }));

  const filename = `candidates-report-${new Date().toISOString().split('T')[0]}`;
  
  return {
    csv: () => exportToCSV(formattedData, filename),
    pdf: () => exportToPDF(formattedData, 'Candidates Report', filename),
    excel: () => exportToExcel(formattedData, filename),
    json: () => exportToJSON(formattedData, filename)
  };
};

// Export Options Component Helper
export const getExportOptions = (data: any[], reportType: string) => {
  if (!data || data.length === 0) return null;

  const baseFilename = `${reportType}-${new Date().toISOString().split('T')[0]}`;
  
  return [
    {
      label: 'Export CSV',
      icon: 'la-file-text-o',
      action: () => {
        if (reportType === 'pipeline') {
          exportPipelineReport(data).csv();
        } else if (reportType === 'placements') {
          exportPlacementsReport(data).csv();
        } else if (reportType === 'candidates') {
          exportCandidatesReport(data).csv();
        } else {
          exportToCSV(data, baseFilename);
        }
      }
    },
    {
      label: 'Export PDF',
      icon: 'la-file-pdf-o',
      action: () => {
        if (reportType === 'pipeline') {
          exportPipelineReport(data).pdf();
        } else if (reportType === 'placements') {
          exportPlacementsReport(data).pdf();
        } else if (reportType === 'candidates') {
          exportCandidatesReport(data).pdf();
        } else {
          exportToPDF(data, `${reportType} Report`, baseFilename);
        }
      }
    },
    {
      label: 'Export Excel',
      icon: 'la-file-excel-o',
      action: () => {
        if (reportType === 'pipeline') {
          exportPipelineReport(data).excel();
        } else if (reportType === 'placements') {
          exportPlacementsReport(data).excel();
        } else if (reportType === 'candidates') {
          exportCandidatesReport(data).excel();
        } else {
          exportToExcel(data, baseFilename);
        }
      }
    }
  ];
};
