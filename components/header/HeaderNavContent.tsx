"use client";

import Link from "next/link";
import { isActiveLink } from "../../utils/linkActiveChecker";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

const HeaderNavContent = () => {
  const { data: session } = useSession();

  return (
    <>
      <nav className="nav main-menu">
        <ul className="navigation" id="navbar">
          {/* Home - Simple link, no dropdown */}
          <li className={usePathname() === "/" ? "current" : ""}>
            <Link href="/">Home</Link>
          </li>

          {/* Find Jobs - Simplified */}
          <li className={usePathname()?.startsWith("/jobs") ? "current" : ""}>
            <Link href="/jobs">Find Jobs</Link>
          </li>

          {/* Employers - With dropdown for dashboard */}
          <li className={`${usePathname()?.startsWith("/employers") ? "current" : ""} dropdown`}>
            <span>Employers</span>
            <ul className="dark:bg-gray-800 dark:text-white" >
              <li className={usePathname()?.startsWith("/employers") && usePathname() === "/employers" ? "current" : ""}>
                <Link href="/employers">Browse Employers</Link>
              </li>
              <li className={usePathname()?.includes("/employers-dashboard") ? "current" : ""}>
                <Link href="/employers-dashboard/dashboard">Employer Dashboard</Link>
              </li>
            </ul>
          </li>

          {/* Candidates - With dropdown for dashboard */}
          <li className={`${usePathname()?.startsWith("/candidates") ? "current" : ""} dropdown`}>
            <span>Candidates</span>
            <ul className="dark:bg-gray-800 dark:text-white" >
              <li className={usePathname() === "/candidates" ? "current" : ""}>
                <Link href="/candidates">Browse Candidates</Link>
              </li>
              <li className={usePathname()?.includes("/candidates-dashboard") ? "current" : ""}>
                <Link href="/candidates-dashboard/dashboard">Candidate Dashboard</Link>
              </li>
            </ul>
          </li>

          {/* Recruiters - With dropdown for dashboard */}
          <li className={`${usePathname()?.startsWith("/recruiters") ? "current" : ""} dropdown`}>
            <span>Recruiters</span>
            <ul className="dark:bg-gray-800 dark:text-white" >
              <li className={usePathname()?.includes("/recruiters-dashboard") ? "current" : ""}>
                <Link href="/recruiters-dashboard/dashboard">Recruiter Dashboard</Link>
              </li>
            </ul>
          </li>

          {/* Resources Dropdown */}
          <li className={`${usePathname()?.startsWith("/faq") || usePathname()?.startsWith("/about") || usePathname()?.startsWith("/contact") ? "current" : ""} dropdown`}>
            <span>Resources</span>
            <ul className="dark:bg-gray-800 dark:text-white">
              <li className={usePathname()?.includes("/faq") ? "current" : ""}>
                <Link href="/faq">FAQ's</Link>
              </li>
              <li className={usePathname()?.includes("/about") ? "current" : ""}>
                <Link href="/about">About Us</Link>
              </li>
              <li className={usePathname()?.includes("/contact") ? "current" : ""}>
                <Link href="/contact">Contact</Link>
              </li>
            </ul>
          </li>

          {/* Admin - Only show for admin users */}
          {session?.user?.role === 'admin' && (
            <li className={`${usePathname()?.startsWith("/admin") ? "current" : ""} dropdown`}>
              <span>Admin</span>
              <ul className="dark:bg-gray-800 dark:text-white">
                <li className={usePathname()?.includes("/admin/dashboard") ? "current" : ""}>
                  <Link href="/admin/dashboard">Admin Dashboard</Link>
                </li>
                <li className={usePathname()?.includes("/admin/recruiters") ? "current" : ""}>
                  <Link href="/admin/recruiters">Manage Recruiters</Link>
                </li>
                <li className={usePathname()?.includes("/admin/setup") ? "current" : ""}>
                  <Link href="/admin/setup">Admin Setup</Link>
                </li>
                <li className={usePathname()?.includes("/admin/update-credentials") ? "current" : ""}>
                  <Link href="/admin/update-credentials">Update Credentials</Link>
                </li>
              </ul>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
};

export default HeaderNavContent;
