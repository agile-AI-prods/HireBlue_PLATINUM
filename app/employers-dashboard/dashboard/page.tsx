"use client";
import DashboadHome from "@/components/dashboard-pages/employers-dashboard/dashboard";
import RoleGuard from "@/components/common/RoleGuard";

const index = () => {
  return (
    <RoleGuard allowedRoles={['employer']}>
      <DashboadHome />
    </RoleGuard>
  );
};

export default index;
