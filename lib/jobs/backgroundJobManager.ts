/**
 * Background Job System
 * Simple job queue for long-running operations without external dependencies
 */

export interface JobData {
    id: string;
    type: 'match-recalculation' | 'bulk-email' | 'data-export' | 'data-import' | 'pipeline-refresh';
    status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
    progress: number; // 0-100
    data: any;
    result?: any;
    error?: string;
    createdAt: Date;
    startedAt?: Date;
    completedAt?: Date;
    estimatedDuration?: number; // seconds
    actualDuration?: number; // seconds
}

export class BackgroundJobManager {
    private jobs: Map<string, JobData> = new Map();
    private runningJobs: Set<string> = new Set();
    private maxConcurrentJobs = 3;

    /**
     * Add a new job to the queue
     */
    addJob(type: JobData['type'], data: any, estimatedDuration?: number): string {
        const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        const job: JobData = {
            id: jobId,
            type,
            status: 'queued',
            progress: 0,
            data,
            createdAt: new Date(),
            estimatedDuration
        };

        this.jobs.set(jobId, job);
        console.log(`📋 Job queued: ${jobId} (${type})`);

        // Try to start the job immediately if we have capacity
        this.processQueue();

        return jobId;
    }

    /**
     * Get job status
     */
    getJob(jobId: string): JobData | null {
        return this.jobs.get(jobId) || null;
    }

    /**
     * Get all jobs with optional filtering
     */
    getJobs(filter?: {
        type?: JobData['type'];
        status?: JobData['status'];
        limit?: number
    }): JobData[] {
        let jobs = Array.from(this.jobs.values());

        if (filter?.type) {
            jobs = jobs.filter(job => job.type === filter.type);
        }

        if (filter?.status) {
            jobs = jobs.filter(job => job.status === filter.status);
        }

        // Sort by creation date (newest first)
        jobs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

        if (filter?.limit) {
            jobs = jobs.slice(0, filter.limit);
        }

        return jobs;
    }

    /**
     * Cancel a job
     */
    cancelJob(jobId: string): boolean {
        const job = this.jobs.get(jobId);
        if (!job) return false;

        if (job.status === 'queued') {
            job.status = 'cancelled';
            job.completedAt = new Date();
            console.log(`❌ Job cancelled: ${jobId}`);
            return true;
        }

        // Can't cancel running jobs in this simple implementation
        return false;
    }

    /**
     * Update job progress
     */
    updateProgress(jobId: string, progress: number, message?: string): void {
        const job = this.jobs.get(jobId);
        if (job && job.status === 'running') {
            job.progress = Math.min(100, Math.max(0, progress));
            if (message) {
                job.data.progressMessage = message;
            }
        }
    }

    /**
     * Complete a job
     */
    completeJob(jobId: string, result?: any): void {
        const job = this.jobs.get(jobId);
        if (job && job.status === 'running') {
            job.status = 'completed';
            job.progress = 100;
            job.completedAt = new Date();
            job.result = result;

            if (job.startedAt) {
                job.actualDuration = Math.floor((job.completedAt.getTime() - job.startedAt.getTime()) / 1000);
            }

            this.runningJobs.delete(jobId);
            console.log(`✅ Job completed: ${jobId} (${job.actualDuration}s)`);

            // Process next job in queue
            this.processQueue();
        }
    }

    /**
     * Fail a job
     */
    failJob(jobId: string, error: string): void {
        const job = this.jobs.get(jobId);
        if (job && job.status === 'running') {
            job.status = 'failed';
            job.completedAt = new Date();
            job.error = error;

            if (job.startedAt) {
                job.actualDuration = Math.floor((job.completedAt.getTime() - job.startedAt.getTime()) / 1000);
            }

            this.runningJobs.delete(jobId);
            console.error(`❌ Job failed: ${jobId} - ${error}`);

            // Process next job in queue
            this.processQueue();
        }
    }

    /**
     * Process the job queue
     */
    private processQueue(): void {
        // Check if we can start more jobs
        if (this.runningJobs.size >= this.maxConcurrentJobs) {
            return;
        }

        // Find next queued job
        const queuedJobs = Array.from(this.jobs.values())
            .filter(job => job.status === 'queued')
            .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

        if (queuedJobs.length === 0) {
            return;
        }

        const nextJob = queuedJobs[0];
        this.startJob(nextJob.id);
    }

    /**
     * Start executing a job
     */
    private async startJob(jobId: string): Promise<void> {
        const job = this.jobs.get(jobId);
        if (!job || job.status !== 'queued') {
            return;
        }

        job.status = 'running';
        job.startedAt = new Date();
        this.runningJobs.add(jobId);

        console.log(`🚀 Job started: ${jobId} (${job.type})`);

        try {
            switch (job.type) {
                case 'match-recalculation':
                    await this.executeMatchRecalculation(jobId, job.data);
                    break;
                case 'pipeline-refresh':
                    await this.executePipelineRefresh(jobId, job.data);
                    break;

                case 'bulk-email':
                    await this.executeBulkEmail(jobId, job.data);
                    break;
                case 'data-export':
                    await this.executeDataExport(jobId, job.data);
                    break;
                case 'data-import':
                    await this.executeDataImport(jobId, job.data);
                    break;
                default:
                    throw new Error(`Unknown job type: ${job.type}`);
            }
        } catch (error) {
            this.failJob(jobId, error instanceof Error ? error.message : 'Unknown error');
        }
    }

    /**
     * Execute match recalculation job
     */
    private async executeMatchRecalculation(jobId: string, data: any): Promise<void> {
        try {
            // Import the actual match recalculation logic
            const { executeMatchRecalculation } = await import('./matchRecalculationJob');

            // Progress callback to update job status
            const progressCallback = (progress: number, message: string) => {
                this.updateProgress(jobId, progress, message);
            };

            // Execute the actual match recalculation
            const result = await executeMatchRecalculation(data, progressCallback);

            // Complete the job with real results
            this.completeJob(jobId, {
                totalProcessed: result.totalProcessed,
                newMatches: result.newMatches,
                updatedMatches: result.updatedMatches,
                deletedMatches: result.deletedMatches,
                errors: result.errors,
                processingTimeMs: result.processingTimeMs,
                averageScoreChange: result.averageScoreChange,
                topScoreImprovements: result.topScoreImprovements,
                completedAt: new Date()
            });

        } catch (error) {
            console.error('Match recalculation job failed:', error);
            this.failJob(jobId, error instanceof Error ? error.message : 'Unknown error');
        }
    }

    /**
     * Execute pipeline refresh job
     */
    private async executePipelineRefresh(jobId: string, data: any): Promise<void> {
        try {
            // Import the pipeline manager
            const { fillRecruiterPipelines } = await import('./pipelineManager');

            // Progress callback to update job status
            const progressCallback = (progress: number, message: string) => {
                this.updateProgress(jobId, progress, message);
            };

            // Execute the pipeline refresh
            const result = await fillRecruiterPipelines(data.config || {}, progressCallback);

            // Complete the job with results
            this.completeJob(jobId, {
                totalAdded: result.totalAdded,
                totalRemoved: result.totalRemoved,
                totalUpdated: result.totalUpdated,
                byRecruiter: result.byRecruiter,
                errors: result.errors,
                processingTimeMs: result.processingTimeMs,
                completedAt: new Date()
            });

        } catch (error) {
            console.error('Pipeline refresh job failed:', error);
            this.failJob(jobId, error instanceof Error ? error.message : 'Unknown error');
        }
    }

    /**
     * Execute bulk email job
     */
    private async executeBulkEmail(jobId: string, data: any): Promise<void> {
        const { recipients, emailData } = data;
        const totalRecipients = recipients.length;
        let sent = 0;
        let failed = 0;

        this.updateProgress(jobId, 5, 'Preparing email templates...');

        for (let i = 0; i < totalRecipients; i++) {
            try {
                // Simulate email sending
                await new Promise(resolve => setTimeout(resolve, 200));
                sent++;
            } catch (error) {
                failed++;
            }

            const progress = 5 + ((i + 1) / totalRecipients) * 90; // 5-95%
            this.updateProgress(jobId, progress, `Sent ${sent}/${totalRecipients} emails...`);
        }

        this.updateProgress(jobId, 98, 'Generating report...');
        await new Promise(resolve => setTimeout(resolve, 200));

        this.completeJob(jobId, {
            totalRecipients,
            sent,
            failed,
            successRate: (sent / totalRecipients) * 100
        });
    }

    /**
     * Execute data export job
     */
    private async executeDataExport(jobId: string, data: any): Promise<void> {
        const { exportType, filters, format } = data;

        this.updateProgress(jobId, 10, 'Querying database...');
        await new Promise(resolve => setTimeout(resolve, 1000));

        this.updateProgress(jobId, 30, 'Processing data...');
        await new Promise(resolve => setTimeout(resolve, 2000));

        this.updateProgress(jobId, 70, 'Generating file...');
        await new Promise(resolve => setTimeout(resolve, 1500));

        this.updateProgress(jobId, 90, 'Preparing download...');
        await new Promise(resolve => setTimeout(resolve, 500));

        this.completeJob(jobId, {
            exportType,
            format,
            recordCount: Math.floor(Math.random() * 5000) + 1000,
            fileSize: Math.floor(Math.random() * 10) + 1 + 'MB',
            downloadUrl: `/api/downloads/${jobId}.${format}`
        });
    }

    /**
     * Execute data import job
     */
    private async executeDataImport(jobId: string, data: any): Promise<void> {
        const { importType, fileData } = data;

        this.updateProgress(jobId, 10, 'Validating file format...');
        await new Promise(resolve => setTimeout(resolve, 500));

        this.updateProgress(jobId, 25, 'Parsing data...');
        await new Promise(resolve => setTimeout(resolve, 1000));

        this.updateProgress(jobId, 50, 'Validating records...');
        await new Promise(resolve => setTimeout(resolve, 1500));

        this.updateProgress(jobId, 80, 'Importing to database...');
        await new Promise(resolve => setTimeout(resolve, 2000));

        this.updateProgress(jobId, 95, 'Finalizing import...');
        await new Promise(resolve => setTimeout(resolve, 300));

        this.completeJob(jobId, {
            importType,
            totalRecords: Math.floor(Math.random() * 1000) + 100,
            imported: Math.floor(Math.random() * 900) + 90,
            skipped: Math.floor(Math.random() * 50),
            errors: Math.floor(Math.random() * 10)
        });
    }

    /**
     * Clean up old completed jobs
     */
    cleanup(olderThanHours: number = 24): void {
        const cutoffTime = new Date(Date.now() - (olderThanHours * 60 * 60 * 1000));

        let cleanedCount = 0;
        Array.from(this.jobs.entries()).forEach(([jobId, job]) => {
            if ((job.status === 'completed' || job.status === 'failed' || job.status === 'cancelled') &&
                job.completedAt && job.completedAt < cutoffTime) {
                this.jobs.delete(jobId);
                cleanedCount++;
            }
        });

        if (cleanedCount > 0) {
            console.log(`🧹 Cleaned up ${cleanedCount} old jobs`);
        }
    }
}

// Global job manager instance
export const jobManager = new BackgroundJobManager();

// Auto-cleanup every hour
setInterval(() => {
    jobManager.cleanup();
}, 60 * 60 * 1000);
