"use client";
import OnboardingWizard from "@/components/candidates-dashboard/onboarding/OnboardingWizard";
import RoleGuard from "@/components/common/RoleGuard";

export default function Page() {
  return (
    <RoleGuard allowedRoles={['candidate']}>
      <div className="auto-container layout-pt-60 layout-pb-60">
        <OnboardingWizard />
      </div>
    </RoleGuard>
  )
}


