# 🔧 SavedJob Migration Instructions

## Error Encountered

```
Error: Cannot read properties of undefined (reading 'findMany')
at prisma.savedJob.findMany
```

**Cause:** The Prisma client doesn't know about the new `SavedJob` model yet because it needs to be regenerated.

---

## Fix Steps

### Option 1: Stop Dev Server and Regenerate (Recommended)

1. **Stop the development server** (Ctrl+C in the terminal running `npm run dev`)

2. **Generate Prisma client:**
   ```bash
   npx prisma generate
   ```

3. **Create migration:**
   ```bash
   npx prisma migrate dev --name add_saved_jobs
   ```

4. **Restart development server:**
   ```bash
   npm run dev
   ```

---

### Option 2: Quick Restart (If migration already exists)

If you've already run the migration:

1. **Stop the dev server** (Ctrl+C)

2. **Restart it:**
   ```bash
   npm run dev
   ```

The Prisma client will be regenerated automatically on restart.

---

## What the Migration Does

The migration will create the `SavedJob` table in your database:

```sql
CREATE TABLE "SavedJob" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SavedJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SavedJob_candidateId_jobId_key" ON "SavedJob"("candidateId", "jobId");

-- CreateIndex
CREATE INDEX "SavedJob_candidateId_idx" ON "SavedJob"("candidateId");

-- CreateIndex
CREATE INDEX "SavedJob_jobId_idx" ON "SavedJob"("jobId");

-- AddForeignKey
ALTER TABLE "SavedJob" ADD CONSTRAINT "SavedJob_candidateId_fkey" 
    FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedJob" ADD CONSTRAINT "SavedJob_jobId_fkey" 
    FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;
```

---

## Verification

After running the migration, verify it worked:

1. **Check Prisma client has SavedJob:**
   ```typescript
   // This should work without errors
   await prisma.savedJob.findMany();
   ```

2. **Check database has table:**
   ```sql
   SELECT * FROM "SavedJob" LIMIT 1;
   ```

3. **Test the API:**
   - Visit: `http://localhost:3000/candidates-dashboard/short-listed-jobs`
   - Should show "No Saved Jobs Yet" (not an error)

---

## Troubleshooting

### If you still get the error after migration:

1. **Clear Next.js cache:**
   ```bash
   rm -rf .next
   npm run dev
   ```

2. **Verify schema.prisma has SavedJob model:**
   - Open `prisma/schema.prisma`
   - Search for `model SavedJob`
   - Should be at the end of the file

3. **Check Prisma client location:**
   ```bash
   ls node_modules/.prisma/client/
   ```
   Should show `index.d.ts` with recent timestamp

---

## Summary

**Current Status:** ⚠️ Prisma client needs regeneration

**Required Action:** 
1. Stop dev server
2. Run `npx prisma generate`
3. Run `npx prisma migrate dev --name add_saved_jobs`
4. Restart dev server

**Expected Result:** ✅ SavedJob API works without errors

---

**Generated:** October 2, 2025
