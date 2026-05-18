'use client';

import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import ThemeToggleSimple from "../common/ThemeToggleSimple";
import { menuToggle } from "../../features/toggle/toggleSlice";

/**
 * UnifiedDashboardHeader
 * Minimal header bar for candidate, employer, and recruiter dashboards
 * Shows: Logo with sidebar toggle, theme toggle, user avatar, and logout
 * Navigation is handled by the sidebar (DashboardCandidatesSidebar, DashboardEmployerSidebar, DashboardRecruiterSidebar)
 */

interface UnifiedDashboardHeaderProps {
    type: 'candidate' | 'employer' | 'recruiter';
}

const UnifiedDashboardHeader = ({ type }: UnifiedDashboardHeaderProps) => {
    const { data: session } = useSession();
    const dispatch = useDispatch();
    const { menu } = useSelector((state: any) => state.toggle);

    const handleSidebarToggle = () => {
        console.log('Toggle clicked! Current menu state:', menu);
        dispatch(menuToggle());
    };

    const getDashboardLink = () => {
        switch (type) {
            case 'candidate':
                return '/candidates-dashboard/dashboard';
            case 'employer':
                return '/employers-dashboard/dashboard';
            case 'recruiter':
                return '/recruiters-dashboard/dashboard';
            default:
                return '/';
        }
    };

    const getUserLabel = () => {
        switch (type) {
            case 'employer':
                return 'Employer';
            case 'candidate':
                return 'Candidate';
            case 'recruiter':
                return 'Recruiter';
            default:
                return '';
        }
    };

    const getAvatarColor = () => {
        switch (type) {
            case 'employer':
                return 'bg-cyan-600';
            case 'candidate':
                return 'bg-orange-600';
            case 'recruiter':
                return 'bg-purple-600';
            default:
                return 'bg-blue-600';
        }
    };

    return (
        <header className="dashboard-header fixed top-0 left-0 right-0 z-[999] bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm h-20">
            <div className="header-inner flex items-center justify-between px-4 lg:px-6 h-full">
                {/* Left Section - Logo & Sidebar Toggle */}
                <div className="flex items-center gap-3">
                    {/* Sidebar Toggle Button */}
                    <button
                        onClick={handleSidebarToggle}
                        className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        title="Toggle Sidebar"
                    >
                        <svg className="w-6 h-6 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>

                    {/* Logo */}
                    <Link href={getDashboardLink()} className="flex items-center gap-3">
                        <Image
                            width={36}
                            height={36}
                            src="/images/HireBlue-banner-logo.png"
                            alt="HireBlue"
                            className="logo-image"
                        />
                        <div className="hidden sm:block">
                            <div className="text-lg font-bold text-gray-900 dark:text-white">HireBlue</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{getUserLabel()}</div>
                        </div>
                    </Link>
                </div>

                {/* Right Section - Utilities */}
                <div className="flex items-center gap-2 sm:gap-4">
                    {/* Theme Toggle */}
                    <ThemeToggleSimple />

                    {/* Notifications Icon (Optional - can be uncommented later) */}
                    {/* <button
                        className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative"
                        title="Notifications"
                    >
                        <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    </button> */}

                    {/* User Profile & Logout */}
                    {session?.user && (
                        <div className="flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-gray-700">
                            {/* User Avatar & Info */}
                            <div className="flex items-center gap-2">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center ${getAvatarColor()} shadow-sm`}>
                                    <span className="text-white font-semibold text-sm">
                                        {session.user.name?.charAt(0).toUpperCase() || 'U'}
                                    </span>
                                </div>
                                <div className="hidden lg:block">
                                    <div className="text-sm font-medium text-gray-900 dark:text-white leading-tight">
                                        {session.user.name}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                        {session.user.email}
                                    </div>
                                </div>
                            </div>

                            {/* Logout Button */}
                            <button
                                onClick={() => signOut({ callbackUrl: '/' })}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                title="Logout"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                <span className="hidden sm:inline text-sm font-medium">Logout</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default UnifiedDashboardHeader;
