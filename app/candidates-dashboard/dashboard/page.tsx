"use client";
import DashboadHome from "@/components/dashboard-pages/candidates-dashboard/dashboard";
import RoleGuard from "@/components/common/RoleGuard";

const index = () => {
  return (
    <RoleGuard allowedRoles={['candidate']}>
      <DashboadHome />
    </RoleGuard>
  );
};

export default index;
