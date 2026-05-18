"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const AdminHeaderNavContent = () => {
    const pathname = usePathname();

    return (
        <>
            <nav className="nav main-menu">
                <ul className="navigation" id="navbar">
                    {/* Dashboard */}
                    <li className={pathname === "/admin/dashboard" ? "current" : ""}>
                        <Link href="/admin/dashboard" className="flex items-center">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            Dashboard
                        </Link>
                    </li>

                    {/* Analytics */}
                    <li className={`${pathname?.startsWith("/admin/analytics") || pathname?.startsWith("/admin/advanced-analytics") ? "current" : ""} dropdown`}>
                        <span className="flex items-center">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            Analytics
                        </span>
                        <ul className="dark:bg-gray-800 dark:text-white">
                            <li className={pathname === "/admin/analytics" ? "current" : ""}>
                                <Link href="/admin/analytics">System Analytics</Link>
                            </li>
                            <li className={pathname === "/admin/advanced-analytics" ? "current" : ""}>
                                <Link href="/admin/advanced-analytics">Advanced Analytics</Link>
                            </li>
                        </ul>
                    </li>

                    {/* User Management */}
                    <li className={`${pathname?.startsWith("/admin/users") || pathname?.startsWith("/admin/recruiters") ? "current" : ""} dropdown`}>
                        <span className="flex items-center">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                            </svg>
                            Users
                        </span>
                        <ul className="dark:bg-gray-800 dark:text-white">
                            <li className={pathname === "/admin/users" ? "current" : ""}>
                                <Link href="/admin/users">All Users</Link>
                            </li>
                            <li className={pathname === "/admin/recruiters" ? "current" : ""}>
                                <Link href="/admin/recruiters">Recruiters</Link>
                            </li>
                        </ul>
                    </li>

                    {/* Jobs & Applications */}
                    <li className={`${pathname?.startsWith("/admin/jobs") || pathname?.startsWith("/admin/applications") || pathname?.startsWith("/admin/heatmap") ? "current" : ""} dropdown`}>
                        <span className="flex items-center">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            Jobs & Apps
                        </span>
                        <ul className="dark:bg-gray-800 dark:text-white">
                            <li className={pathname === "/admin/jobs" ? "current" : ""}>
                                <Link href="/admin/jobs">Jobs</Link>
                            </li>
                            <li className={pathname === "/admin/applications" ? "current" : ""}>
                                <Link href="/admin/applications">Applications</Link>
                            </li>
                            <li className={pathname === "/admin/heatmap" ? "current" : ""}>
                                <Link href="/admin/heatmap">Market Heatmap</Link>
                            </li>
                            <li className={pathname === "/admin/recalculate-matches" ? "current" : ""}>
                                <Link href="/admin/recalculate-matches">Recalculate Matches</Link>
                            </li>
                        </ul>
                    </li>

                    {/* System */}
                    <li className={`${pathname?.startsWith("/admin/settings") || pathname?.startsWith("/admin/setup") || pathname?.startsWith("/admin/seed-jobs") || pathname?.startsWith("/admin/update-credentials") ? "current" : ""} dropdown`}>
                        <span className="flex items-center">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            System
                        </span>
                        <ul className="dark:bg-gray-800 dark:text-white">
                            <li className={pathname === "/admin/settings" ? "current" : ""}>
                                <Link href="/admin/settings">Settings</Link>
                            </li>
                            <li className={pathname === "/admin/setup" ? "current" : ""}>
                                <Link href="/admin/setup">Setup</Link>
                            </li>
                            <li className={pathname === "/admin/seed-jobs" ? "current" : ""}>
                                <Link href="/admin/seed-jobs">Seed Jobs</Link>
                            </li>
                            <li className={pathname === "/admin/update-credentials" ? "current" : ""}>
                                <Link href="/admin/update-credentials">Update Credentials</Link>
                            </li>
                        </ul>
                    </li>
                </ul>
            </nav>
        </>
    );
};

export default AdminHeaderNavContent;
