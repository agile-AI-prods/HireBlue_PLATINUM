# 🔧 Match Score Display Issue - Debug & Fix

**Date:** October 2, 2025  
**Status:** Debugging in progress 🔍

---

## Issue Observed

From the screenshot, the jobs page shows "Check Match" buttons instead of actual match scores, indicating that match scores are not being calculated or displayed properly.

---

## Potential Root Causes

### 1. ⚠️ **Candidate Assessment Not Completed**
Most likely cause: The candidate hasn't completed their psychometric assessment.

**Requirements for Match Score:**
- ✅ Candidate must be authenticated
- ✅ Candidate profile must exist
- ⚠️ **Candidate must have completed assessment** (`assessmentCompleted: true`)
- ⚠️ **Candidate must have quadrant scores** (`qIntrinsic`, `qGrowth`, `qStability`, `qSwitching`)

### 2. 🔧 **API Response Format Mismatch**
The API returns `score` but component was looking for `matchScore` or `overallScore`.

**Fix Applied:**
```typescript
// Now handles all possible property names
const score = matchData.score || matchData.matchScore || matchData.overallScore;
```

### 3. 📊 **Missing Job Culture Requirements**
Jobs need culture assessment data to calculate match scores:
- `qIntrinsic`, `qGrowth`, `qStability`, `qSwitching` values

---

## Debugging Steps Applied

### 1. ✅ Enhanced Error Logging
Added comprehensive console logging to track the match score flow:

```typescript
console.log('🔍 Fetching match score for job:', job.id);
console.log('👤 Candidate profile:', { id: candidate?.id, assessmentCompleted: candidate?.assessmentCompleted });
console.log('🎯 Requesting match score from API...');
console.log('📊 Match API response status:', matchRes.status);
console.log('✅ Match data received:', matchData);
console.log('🎯 Extracted score:', score);
console.log('✅ Setting match score:', roundedScore);
```

### 2. ✅ Assessment Completion Check
Added check for candidate assessment completion:

```typescript
if (!candidate.assessmentCompleted) {
    console.log('⚠️ Candidate has not completed assessment - cannot calculate match score');
    return;
}
```

### 3. ✅ Flexible Score Property Handling
Updated to handle multiple possible score property names:

```typescript
const score = matchData.score || matchData.matchScore || matchData.overallScore;
```

---

## How to Test & Debug

### 1. **Open Browser Console**
1. Navigate to `/jobs` page as a logged-in candidate
2. Open Developer Tools (F12)
3. Go to Console tab
4. Click a "Check Match" button
5. Look for debug messages

### 2. **Expected Debug Output**

**If Assessment Not Completed:**
```
🔍 Fetching match score for job: job_123
👤 Candidate profile: { id: "cand_456", assessmentCompleted: false }
⚠️ Candidate has not completed assessment - cannot calculate match score
```

**If Assessment Completed:**
```
🔍 Fetching match score for job: job_123
👤 Candidate profile: { id: "cand_456", assessmentCompleted: true }
🎯 Requesting match score from API...
📊 Match API response status: 200
✅ Match data received: { score: 85.5, breakdown: {...} }
🎯 Extracted score: 85.5
✅ Setting match score: 86
```

**If API Error:**
```
🔍 Fetching match score for job: job_123
👤 Candidate profile: { id: "cand_456", assessmentCompleted: true }
🎯 Requesting match score from API...
📊 Match API response status: 400
❌ Match API error: 400 { error: "Candidate has not completed assessment" }
```

---

## Most Likely Solution

### **Complete the Candidate Assessment**

The user (Goran) needs to complete their psychometric assessment:

1. **Navigate to Assessment:**
   - Go to `/candidates-dashboard/dashboard`
   - Look for "Complete Your Assessment" banner
   - Or go directly to `/candidates-dashboard/assessment`

2. **Complete 4-Quadrant Assessment:**
   - Answer questions about work motivation
   - Answer questions about growth preferences  
   - Answer questions about stability needs
   - Answer questions about switching intentions

3. **After Completion:**
   - `assessmentCompleted` will be `true`
   - Quadrant scores will be calculated
   - Match scores will start appearing on job cards

---

## API Requirements Check

### **Candidate Data Required:**
```sql
SELECT 
    assessmentCompleted,
    qIntrinsic, qGrowth, qStability, qSwitching,
    expectedSalaryMin, expectedSalaryMax,
    zipCode, maxCommuteMiles
FROM "Candidate" 
WHERE userId = 'current_user_id';
```

### **Job Data Required:**
```sql
SELECT 
    qIntrinsic, qGrowth, qStability, qSwitching,
    salaryMin, salaryMax,
    location, commuteRadius,
    trade, urgencyLevel
FROM "Job" 
WHERE id = 'job_id';
```

---

## Alternative Solutions

### 1. **Mock Assessment for Testing**
If you want to test match scores without completing assessment:

```sql
UPDATE "Candidate" 
SET 
    assessmentCompleted = true,
    qIntrinsic = 4.2,
    qGrowth = 3.8,
    qStability = 4.0,
    qSwitching = 2.5
WHERE userId = 'current_user_id';
```

### 2. **Seed Jobs with Culture Data**
Ensure jobs have culture requirements:

```sql
UPDATE "Job" 
SET 
    qIntrinsic = 4.0,
    qGrowth = 3.5,
    qStability = 4.2,
    qSwitching = 2.8
WHERE qIntrinsic IS NULL;
```

---

## Files Modified

| File                                                           | Changes                                |
| -------------------------------------------------------------- | -------------------------------------- |
| `components/job-listing-pages/components/JobCardWithMatch.tsx` | Added debug logging + assessment check |

---

## Next Steps

1. **Check Console Logs** - See what the debug output shows
2. **Complete Assessment** - Most likely solution
3. **Verify Job Data** - Ensure jobs have culture requirements
4. **Test Match Scores** - Should appear after assessment completion

---

## Expected Behavior After Fix

✅ **Assessment Completed:**
- Match score badges appear instead of "Check Match" buttons
- Scores range from 0-100
- High matches (80+) show "Top Match" badge
- Good matches (70+) show encouragement message

✅ **Assessment Not Completed:**
- "Check Match" buttons remain
- Console shows clear message about missing assessment
- User guided to complete assessment

---

**Status:** Debug logging added - Ready for testing 🔍

**Next Action:** Check browser console when clicking "Check Match" buttons

---

**Generated:** October 2, 2025
