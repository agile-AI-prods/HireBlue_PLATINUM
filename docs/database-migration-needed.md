# 🗄️ Database Schema Update Required

## New Fields for Job Model

Add these fields to the Job model in `prisma/schema.prisma`:

```prisma
model Job {
  // ... existing fields
  
  // New Dynamic Application System fields
  postingTier              String   @default("standard") // "quick", "standard", "premium"
  applicationComplexity    String   @default("smart")    // "simple", "smart", "comprehensive"
  estimatedApplicationTime Int      @default(10)         // Minutes
  
  // ... rest of existing fields
}
```

## Migration Command

After updating the schema, run:

```bash
npx prisma db push
```

## Optional: Add Enum for Type Safety

```prisma
enum JobPostingTier {
  quick
  standard
  premium
}

enum ApplicationComplexity {
  simple
  smart  
  comprehensive
}

model Job {
  // ... existing fields
  postingTier              JobPostingTier        @default(standard)
  applicationComplexity    ApplicationComplexity @default(smart)
  estimatedApplicationTime Int                   @default(10)
  // ... rest of fields
}
```

## Default Values for Existing Jobs

All existing jobs will default to:
- `postingTier`: "standard"
- `applicationComplexity`: "smart" 
- `estimatedApplicationTime`: 10 minutes

This ensures backward compatibility while enabling the new dynamic system.
