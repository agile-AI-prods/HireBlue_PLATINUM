/**
 * Enhanced profile completion calculation
 * Calculates completion percentage based on all profile fields
 */

interface ProfileCompletionFields {
    // Basic Info (30% weight)
    firstName: boolean;
    lastName: boolean;
    phone: boolean;
    location: boolean;
    about: boolean;

    // License Info (25% weight)
    licenseType: boolean;
    licenseNumber: boolean;
    licenseState: boolean;
    licenseExpiry: boolean;

    // Experience & Skills (20% weight)
    experienceLevel: boolean;
    yearsExperience: boolean;

    // Salary & Preferences (15% weight)
    expectedSalaryMin: boolean;
    expectedSalaryMax: boolean;
    availabilityStatus: boolean;

    // Professional Details (10% weight)
    professionalSummary: boolean;
    availabilityStartDate: boolean;
    readinessTier: boolean;
}

export function calculateProfileCompletion(candidate: any): { completion: number; status: string; missingFields: string[] } {
    const fields: ProfileCompletionFields = {
        // Basic Info (30%)
        firstName: !!candidate.firstName?.trim(),
        lastName: !!candidate.lastName?.trim(),
        phone: !!candidate.phone?.trim(),
        location: !!candidate.location?.trim(),
        about: !!candidate.about?.trim(),

        // License Info (25%)
        licenseType: !!candidate.licenseType?.trim(),
        licenseNumber: !!candidate.licenseNumber?.trim(),
        licenseState: !!candidate.licenseState?.trim(),
        licenseExpiry: !!candidate.licenseExpiry,

        // Experience & Skills (20%)
        experienceLevel: !!candidate.experienceLevel?.trim(),
        yearsExperience: (candidate.yearsExperience || 0) > 0,

        // Salary & Preferences (15%)
        expectedSalaryMin: (candidate.expectedSalaryMin || 0) > 0,
        expectedSalaryMax: (candidate.expectedSalaryMax || 0) > 0,
        availabilityStatus: !!candidate.availabilityStatus?.trim(),

        // Professional Details (10%)
        professionalSummary: !!candidate.professionalSummary?.trim(),
        availabilityStartDate: !!candidate.availabilityStartDate,
        readinessTier: !!candidate.readinessTier?.trim(),
    };

    // Weighted completion calculation
    const weights = {
        basic: 30, // Basic info
        license: 25, // License info
        experience: 20, // Experience & skills
        salary: 15, // Salary & preferences
        professional: 10 // Professional details
    };

    // Calculate completion for each category
    const basicCompletion = (
        (fields.firstName ? 1 : 0) +
        (fields.lastName ? 1 : 0) +
        (fields.phone ? 1 : 0) +
        (fields.location ? 1 : 0) +
        (fields.about ? 1 : 0)
    ) / 5;

    const licenseCompletion = (
        (fields.licenseType ? 1 : 0) +
        (fields.licenseNumber ? 1 : 0) +
        (fields.licenseState ? 1 : 0) +
        (fields.licenseExpiry ? 1 : 0)
    ) / 4;

    const experienceCompletion = (
        (fields.experienceLevel ? 1 : 0) +
        (fields.yearsExperience ? 1 : 0)
    ) / 2;

    const salaryCompletion = (
        (fields.expectedSalaryMin ? 1 : 0) +
        (fields.expectedSalaryMax ? 1 : 0) +
        (fields.availabilityStatus ? 1 : 0)
    ) / 3;

    const professionalCompletion = (
        (fields.professionalSummary ? 1 : 0) +
        (fields.availabilityStartDate ? 1 : 0) +
        (fields.readinessTier ? 1 : 0)
    ) / 3;

    // Calculate weighted total
    const weightedCompletion = (
        (basicCompletion * weights.basic) +
        (licenseCompletion * weights.license) +
        (experienceCompletion * weights.experience) +
        (salaryCompletion * weights.salary) +
        (professionalCompletion * weights.professional)
    );

    const completion = Math.round(weightedCompletion);

    // Determine status
    let status = 'basic';
    if (completion >= 90) {
        status = 'application_ready';
    } else if (completion >= 60) {
        status = 'complete';
    }

    // Identify missing critical fields
    const missingFields: string[] = [];
    if (!fields.firstName) missingFields.push('First Name');
    if (!fields.lastName) missingFields.push('Last Name');
    if (!fields.phone) missingFields.push('Phone Number');
    if (!fields.location) missingFields.push('Location');
    if (!fields.licenseType) missingFields.push('License Type');
    if (!fields.experienceLevel) missingFields.push('Experience Level');
    if (!fields.expectedSalaryMin) missingFields.push('Expected Salary');

    return { completion, status, missingFields };
}
