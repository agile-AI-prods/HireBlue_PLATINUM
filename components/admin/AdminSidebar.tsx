'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useDispatch, useSelector } from 'react-redux';
import { adminSidebarToggle } from '../../features/toggle/toggleSlice';

const AdminSidebar = () => {
    const pathname = usePathname();
    const { data: session } = useSession();
    const dispatch = useDispatch();
    const { adminSidebarCollapsed } = useSelector((state: any) => state.toggle);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const menuItems = [
        {
            section: 'Main',
            items: [
                { icon: '🏠', label: 'Dashboard', path: '/admin/dashboard' },
                { icon: '📊', label: 'Analytics', path: '/admin/analytics' },
            ]
        },
        {
            section: 'User Management',
            items: [
                { icon: '👥', label: 'Users', path: '/admin/users' },
                { icon: '💼', label: 'Recruiters', path: '/admin/recruiters' },
            ]
        },
        {
            section: 'Business Operations',
            items: [
                { icon: '💼', label: 'Jobs', path: '/admin/jobs' },
                { icon: '📋', label: 'Applications', path: '/admin/applications' },
                { icon: '🤝', label: 'Introductions', path: '/admin/introductions' },
                { icon: '🎯', label: 'Placements', path: '/admin/placements' },
            ]
        },
        {
            section: 'Market Intelligence',
            items: [
                { icon: '🗺️', label: 'Market Heatmap', path: '/admin/heatmap' },
                { icon: '📈', label: 'Market Intelligence', path: '/admin/market-intelligence' },
                { icon: '🔄', label: 'Recalculate Matches', path: '/admin/recalculate-matches' },
            ]
        },
        {
            section: 'Data Management',
            items: [
                { icon: '📊', label: 'Import Excel Data', path: '/admin/import-excel-data' },
                { icon: '📋', label: 'Excel Operations', path: '/admin/excel-import-export' },
                { icon: '⚙️', label: 'Trade Configurations', path: '/admin/trade-configurations' },
                { icon: '🏢', label: 'Provider Licenses', path: '/admin/provider-licenses' },
            ]
        },
        {
            section: 'System',
            items: [
                { icon: '🛡️', label: 'Compliance', path: '/admin-dashboard/compliance' },
                { icon: '⚙️', label: 'Settings', path: '/admin/settings' },
                ...(process.env.NODE_ENV === 'development' ? [
                    { icon: '🔍', label: 'Quality Assurance', path: '/admin/quality-assurance' },
                    { icon: '⚙️', label: 'Background Jobs', path: '/admin/background-jobs' },
                    { icon: '🌱', label: 'Seed Jobs', path: '/admin/seed-jobs' },
                    { icon: '🔧', label: 'Setup', path: '/admin/setup' },
                ] : [])
            ]
        },
    ];

    const isActive = (path: string) => pathname === path;

    return (
        <>
            {/* Mobile Menu Toggle Button */}
            <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="fixed top-4 left-4 z-50 lg:hidden p-2 bg-gray-900 text-white rounded-lg shadow-lg"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isMobileMenuOpen ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    )}
                </svg>
            </button>

            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed left-0 top-0 h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-700 transition-all duration-300 z-40 ${adminSidebarCollapsed ? 'w-20' : 'w-64'
                    } ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                    {!adminSidebarCollapsed && (
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-sm font-bold text-white">
                                HB
                            </div>
                            <span className="font-bold text-lg">HireBlue</span>
                        </div>
                    )}
                    <button
                        onClick={() => dispatch(adminSidebarToggle())}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        {adminSidebarCollapsed ? '→' : '←'}
                    </button>
                </div>

                {/* Menu Items */}
                <nav className="p-4 overflow-y-auto h-[calc(100vh-160px)]">
                    {menuItems.map((section, idx) => (
                        <div key={idx} className="mb-6">
                            {!adminSidebarCollapsed && (
                                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 px-2">
                                    {section.section}
                                </h3>
                            )}
                            <div className="space-y-1">
                                {section.items.map((item) => (
                                    <Link
                                        key={item.path}
                                        href={item.path}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${isActive(item.path)
                                            ? 'bg-blue-600 text-white'
                                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                                            }`}
                                        title={adminSidebarCollapsed ? item.label : ''}
                                    >
                                        <span className="text-xl">{item.icon}</span>
                                        {!adminSidebarCollapsed && (
                                            <span className="text-sm font-medium">{item.label}</span>
                                        )}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* User Profile Section (Bottom) */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                    {session?.user && !adminSidebarCollapsed && (
                        <div className="mb-3">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold text-white">
                                    {session.user.name?.charAt(0).toUpperCase() || 'A'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                        {session.user.name || 'Admin'}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                        {session.user.email}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    {session?.user && adminSidebarCollapsed && (
                        <div className="flex justify-center mb-3">
                            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold text-white">
                                {session.user.name?.charAt(0).toUpperCase() || 'A'}
                            </div>
                        </div>
                    )}
                    <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-red-100 dark:hover:bg-red-600 hover:text-red-600 dark:hover:text-white transition-all ${adminSidebarCollapsed ? 'justify-center' : ''
                            }`}
                        title={adminSidebarCollapsed ? 'Logout' : ''}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        {!adminSidebarCollapsed && <span className="text-sm font-medium">Logout</span>}
                    </button>
                </div>
            </aside>
        </>
    );
};

export default AdminSidebar;

