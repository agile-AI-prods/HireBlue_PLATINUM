#!/usr/bin/env node

/**
 * Dark Mode Implementation Utility
 * Systematically applies dark mode classes across all dashboard components
 */

const fs = require('fs');
const path = require('path');

// Standard dark mode class mappings
const DARK_MODE_MAPPINGS = {
    // Background colors
    'bg-white': 'bg-white dark:bg-gray-800',
    'bg-gray-50': 'bg-gray-50 dark:bg-gray-700',
    'bg-gray-100': 'bg-gray-100 dark:bg-gray-600',

    // Text colors
    'text-gray-900': 'text-gray-900 dark:text-gray-100',
    'text-gray-800': 'text-gray-800 dark:text-gray-200',
    'text-gray-700': 'text-gray-700 dark:text-gray-300',
    'text-gray-600': 'text-gray-600 dark:text-gray-400',
    'text-muted': 'text-muted dark:text-gray-400',

    // Border colors
    'border-gray-200': 'border-gray-200 dark:border-gray-700',
    'border-gray-300': 'border-gray-300 dark:border-gray-600',

    // Common dashboard classes
    'dashboard-outer': 'dashboard-outer dark:bg-gray-900 dark:text-gray-100',
    'ls-widget': 'ls-widget dark:bg-gray-800 dark:text-white',
    'widget-title': 'widget-title dark:text-white',
    'widget-content': 'widget-content dark:text-white',
};

// Dashboard wrapper classes
const DASHBOARD_WRAPPER_CLASSES = 'dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100';

// Files to update (dashboard components)
const DASHBOARD_COMPONENTS = [
    // Candidates Dashboard
    'components/dashboard-pages/candidates-dashboard/applied-jobs/index.tsx',
    'components/dashboard-pages/candidates-dashboard/assessment/index.tsx',
    'components/dashboard-pages/candidates-dashboard/change-password/index.tsx',
    'components/dashboard-pages/candidates-dashboard/cv-manager/index.tsx',
    'components/dashboard-pages/candidates-dashboard/job-alerts/index.tsx',
    'components/dashboard-pages/candidates-dashboard/messages/index.tsx',
    'components/dashboard-pages/candidates-dashboard/packages/index.tsx',
    'components/dashboard-pages/candidates-dashboard/short-listed-jobs/index.tsx',

    // Recruiters Dashboard
    'components/dashboard-pages/recruiters-dashboard/change-password/index.tsx',
    'components/dashboard-pages/recruiters-dashboard/employer-pipeline/index.tsx',
    'components/dashboard-pages/recruiters-dashboard/interviews/index.tsx',
    'components/dashboard-pages/recruiters-dashboard/introductions/index.tsx',
    'components/dashboard-pages/recruiters-dashboard/invoices/index.tsx',
    'components/dashboard-pages/recruiters-dashboard/messages/index.tsx',
    'components/dashboard-pages/recruiters-dashboard/my-profile/index.tsx',
    'components/dashboard-pages/recruiters-dashboard/notes/index.tsx',
    'components/dashboard-pages/recruiters-dashboard/performance/index.tsx',
    'components/dashboard-pages/recruiters-dashboard/pipeline/index.tsx',
    'components/dashboard-pages/recruiters-dashboard/placements/index.tsx',

    // Employers Dashboard
    'components/dashboard-pages/employers-dashboard/all-applicants/index.tsx',
    'components/dashboard-pages/employers-dashboard/change-password/index.tsx',
    'components/dashboard-pages/employers-dashboard/manage-jobs/index.tsx',
    'components/dashboard-pages/employers-dashboard/messages/index.tsx',
    'components/dashboard-pages/employers-dashboard/packages/index.tsx',
    'components/dashboard-pages/employers-dashboard/post-jobs/index.tsx',
    'components/dashboard-pages/employers-dashboard/resume-alerts/index.tsx',
    'components/dashboard-pages/employers-dashboard/shortlisted-resumes/index.tsx',
];

function updateDashboardComponent(filePath) {
    if (!fs.existsSync(filePath)) {
        console.log(`⚠️  File not found: ${filePath}`);
        return false;
    }

    try {
        let content = fs.readFileSync(filePath, 'utf8');
        let updated = false;

        // Update dashboard wrapper class
        if (content.includes('className="dashboard') && !content.includes('dark:bg-gray-900')) {
            content = content.replace(
                /className="dashboard[^"]*"/g,
                `className="${DASHBOARD_WRAPPER_CLASSES}"`
            );
            updated = true;
        }

        // Update dashboard-outer class
        if (content.includes('dashboard-outer') && !content.includes('dark:bg-gray-900')) {
            content = content.replace(
                /className="dashboard-outer[^"]*"/g,
                'className="dashboard-outer dark:bg-gray-900 dark:text-gray-100"'
            );
            updated = true;
        }

        // Update ls-widget classes
        if (content.includes('ls-widget') && !content.includes('dark:bg-gray-800')) {
            content = content.replace(
                /className="ls-widget[^"]*"/g,
                'className="ls-widget dark:bg-gray-800 dark:text-white"'
            );
            updated = true;
        }

        // Update widget-title classes
        if (content.includes('widget-title') && !content.includes('dark:text-white')) {
            content = content.replace(
                /<h4[^>]*>/g,
                (match) => {
                    if (match.includes('dark:text-white')) return match;
                    return match.replace('>', ' className="dark:text-white">');
                }
            );
            updated = true;
        }

        // Update text-muted classes
        content = content.replace(
            /className="([^"]*\s)?text-muted(\s[^"]*)?"/g,
            (match, before = '', after = '') => {
                if (match.includes('dark:text-gray-400')) return match;
                return `className="${before}text-muted dark:text-gray-400${after}"`;
            }
        );

        if (updated) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`✅ Updated: ${filePath}`);
            return true;
        } else {
            console.log(`ℹ️  Already up to date: ${filePath}`);
            return false;
        }
    } catch (error) {
        console.error(`❌ Error updating ${filePath}:`, error.message);
        return false;
    }
}

function main() {
    console.log('🌙 Starting Dark Mode Implementation...\n');

    let updatedCount = 0;
    let totalCount = 0;

    DASHBOARD_COMPONENTS.forEach(filePath => {
        totalCount++;
        if (updateDashboardComponent(filePath)) {
            updatedCount++;
        }
    });

    console.log(`\n🎉 Dark Mode Implementation Complete!`);
    console.log(`📊 Updated: ${updatedCount}/${totalCount} files`);

    if (updatedCount > 0) {
        console.log('\n🔧 Next Steps:');
        console.log('1. Test all dashboard pages in both light and dark modes');
        console.log('2. Check for any missing dark mode classes in sub-components');
        console.log('3. Update any custom CSS that might need dark mode variants');
        console.log('4. Test theme toggle functionality across all pages');
    }
}

if (require.main === module) {
    main();
}

module.exports = {
    updateDashboardComponent,
    DARK_MODE_MAPPINGS,
    DASHBOARD_WRAPPER_CLASSES
};
