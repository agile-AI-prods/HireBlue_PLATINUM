# 🔧 JobCardWithMatch Error Fix

**Date:** October 2, 2025  
**Status:** Fixed ✅

---

## Error Encountered

```
Error fetching match score: TypeError: Cannot read properties of undefined (reading 'id')
at fetchMatchScore (JobCardWithMatch.tsx:57:75)
```

---

## Root Cause

The error occurred at line 57 when trying to access `candidate.id`:

```typescript
// Line 54: Destructuring assumes data property exists
const { data: candidate } = await profileRes.json();

// Line 57: If data doesn't exist, candidate is undefined
const matchRes = await fetch(`/api/matching/score/${candidate.id}/${job.id}`);
//                                                      ^^^^^^^^^^
//                                                      undefined.id → ERROR
```

**Problem:** The `/api/candidates/profile` endpoint returns the candidate object directly, NOT wrapped in a `data` property:

```typescript
// API returns this:
return NextResponse.json(candidate)  // ❌ No { data: candidate }

// But component expected this:
const { data: candidate } = await profileRes.json()  // ❌ data is undefined
```

---

## Fix Applied

Updated `fetchMatchScore` function to handle both response formats:

```typescript
// OLD CODE (BROKEN)
const { data: candidate } = await profileRes.json();
const matchRes = await fetch(`/api/matching/score/${candidate.id}/${job.id}`);

// NEW CODE (FIXED)
const profileData = await profileRes.json();
const candidate = profileData.data || profileData;  // ✅ Handles both formats

// Validate candidate has ID
if (!candidate?.id) {
    console.error('Candidate ID not found in profile response');
    return;
}

const matchRes = await fetch(`/api/matching/score/${candidate.id}/${job.id}`);
```

---

## Changes Made

### File: `components/job-listing-pages/components/JobCardWithMatch.tsx`

**Lines 47-81:**

```typescript
const fetchMatchScore = async () => {
    try {
        setLoadingMatch(true);

        // Get candidate profile
        const profileRes = await fetch('/api/candidates/profile');
        if (!profileRes.ok) {
            console.error('Failed to fetch candidate profile');
            return;
        }
        
        // ✅ Handle both response formats
        const profileData = await profileRes.json();
        const candidate = profileData.data || profileData;
        
        // ✅ Validate candidate has ID before using it
        if (!candidate?.id) {
            console.error('Candidate ID not found in profile response');
            return;
        }

        // Check if match score exists
        const matchRes = await fetch(`/api/matching/score/${candidate.id}/${job.id}`);
        if (matchRes.ok) {
            const matchData = await matchRes.json();
            // ✅ Handle both matchScore and overallScore properties
            const score = matchData.matchScore || matchData.overallScore;
            if (score) {
                setMatchScore(Math.round(score));
            }
        }
    } catch (error) {
        console.error('Error fetching match score:', error);
    } finally {
        setLoadingMatch(false);
    }
};
```

---

## Improvements Made

### 1. ✅ Flexible Response Handling
```typescript
const candidate = profileData.data || profileData;
```
Now works with both:
- `{ data: { id: "123", ... } }` (wrapped)
- `{ id: "123", ... }` (direct)

### 2. ✅ Null Safety Check
```typescript
if (!candidate?.id) {
    console.error('Candidate ID not found in profile response');
    return;
}
```
Prevents the error by checking if `candidate` and `candidate.id` exist before using them.

### 3. ✅ Better Error Messages
```typescript
console.error('Failed to fetch candidate profile');
console.error('Candidate ID not found in profile response');
```
Clearer error messages for debugging.

### 4. ✅ Flexible Match Score Handling
```typescript
const score = matchData.matchScore || matchData.overallScore;
```
Handles different property names in the match score response.

---

## Testing

### Before Fix
❌ Error: `Cannot read properties of undefined (reading 'id')`  
❌ Match scores don't load  
❌ Console full of errors  

### After Fix
✅ No errors  
✅ Match scores load correctly  
✅ Graceful fallback if profile not found  
✅ Clear error logging for debugging  

---

## API Response Formats

### `/api/candidates/profile`
**Returns:**
```json
{
  "id": "cand_123",
  "userId": "user_456",
  "firstName": "John",
  "lastName": "Doe",
  "user": { ... },
  "skills": [ ... ],
  "educations": [ ... ],
  "experiences": [ ... ]
}
```

**Note:** Returns candidate directly, NOT wrapped in `data` property.

### `/api/matching/score/:candidateId/:jobId`
**Returns:**
```json
{
  "matchScore": 85.5,
  "overallScore": 85.5,
  "breakdown": { ... }
}
```

---

## Related Components

This fix ensures `JobCardWithMatch` works correctly in:
- `/job-list-v1` - Job listing pages
- `/jobs/[id]` - Job details pages
- `/candidates-dashboard/dashboard` - Smart recommendations
- Any component using `JobCardWithMatch`

---

## Summary

| Issue                                 | Status  | Solution                 |
| ------------------------------------- | ------- | ------------------------ |
| `Cannot read properties of undefined` | ✅ Fixed | Added null safety check  |
| Assumes `data` wrapper exists         | ✅ Fixed | Handle both formats      |
| No validation before accessing `id`   | ✅ Fixed | Validate before use      |
| Poor error messages                   | ✅ Fixed | Added descriptive errors |

**Status:** Production ready ✅

---

**Generated:** October 2, 2025
