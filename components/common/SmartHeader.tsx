"use client";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import Header from "../home-13/Header";
import UnifiedDashboardHeader from "../header/UnifiedDashboardHeader";
import AdminHeader from "../header/AdminHeader";

const SmartHeader = () => {
  const pathname = usePathname();
  const { data: session } = useSession();

  // Hide header on login and register pages for unauthenticated users
  if ((pathname === "/login" || pathname === "/register") && !session?.user) {
    return null;
  }

  // Dashboard routes need their specific headers
  if (pathname?.includes("/employers-dashboard")) {
    return <UnifiedDashboardHeader type="employer" />;
  }

  if (pathname?.includes("/candidates-dashboard")) {
    return <UnifiedDashboardHeader type="candidate" />;
  }

  if (pathname?.includes("/recruiters-dashboard")) {
    return <UnifiedDashboardHeader type="recruiter" />;
  }

  if (pathname?.includes("/admin")) {
    return <AdminHeader />;
  }

  // If logged in, prefer role-based header as default everywhere
  if (session?.user?.role === 'employer') {
    return <UnifiedDashboardHeader type="employer" />;
  }

  if (session?.user?.role === 'candidate') {
    return <UnifiedDashboardHeader type="candidate" />;
  }

  if (session?.user?.role === 'recruiter') {
    return <UnifiedDashboardHeader type="recruiter" />;
  }

  if (session?.user?.role === 'admin') {
    return <AdminHeader />;
  }

  // Default header for guests
  return <Header />;
};

export default SmartHeader;
