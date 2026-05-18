'use client'

import Link from "next/link";
import { useEffect, useState } from "react";
import AdminHeaderNavContent from "./AdminHeaderNavContent";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import ThemeToggleSimple from "../common/ThemeToggleSimple";
import { adminSidebarToggle } from "../../features/toggle/toggleSlice";

const AdminHeader = () => {
    const [navbar, setNavbar] = useState(false);
    const dispatch = useDispatch();
    const { adminSidebarCollapsed } = useSelector((state: any) => state.toggle);

    const changeBackground = () => {
        if (window.scrollY >= 100) {
            setNavbar(true);
        } else {
            setNavbar(false);
        }
    };

    useEffect(() => {
        window.addEventListener("scroll", changeBackground);
    }, []);

    const { data: session } = useSession();

    const handleSidebarToggle = () => {
        console.log('Admin sidebar toggle clicked! Current state:', adminSidebarCollapsed);
        dispatch(adminSidebarToggle());
    };

    return (
        // <!-- Admin Header-->
        <header
            className={`main-header -type-1 dark:bg-gray-900 dark:border-b dark:border-gray-700 ${navbar ? "fixed-header animated slideInDown" : ""
                }`}
        >
            {/* <!-- Main box --> */}
            <div className="main-box">
                {/* <!--Nav Outer --> */}
                <div className="nav-outer">
                    {/* Sidebar Toggle Button */}
                    <button
                        onClick={handleSidebarToggle}
                        className="flex items-center justify-center w-10 h-10 mr-3 rounded-lg hover:bg-gray-700 dark:hover:bg-gray-800 transition-colors"
                        title="Toggle Sidebar"
                    >
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>

                    <div className="logo-box">
                        <div className="logo">
                            <Link href="/admin/dashboard">
                                <div className="flex items-center">
                                    <Image
                                        width={40}
                                        height={40}
                                        src="/images/HireBlue-banner-logo.png"
                                        alt="HireBlue Admin"
                                        className="logo-image mr-3"
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-lg font-bold text-white">HireBlue</span>
                                        <span className="text-xs text-blue-300">Admin Panel</span>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    </div>
                    {/* End .logo-box */}

                    <AdminHeaderNavContent />
                    {/* <!-- Admin Menu End--> */}
                </div>
                {/* End .nav-outer */}

                <div className="outer-box">
                    <div className="btn-box d-flex align-items-center">
                        <ThemeToggleSimple className="me-3" />

                        {/* Admin User Info */}
                        {session?.user && (
                            <div className="flex items-center space-x-3">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </div>
                                    <div className="hidden md:block">
                                        <div className="text-sm font-medium text-white">{session.user.name}</div>
                                        <div className="text-xs text-blue-300">Administrator</div>
                                    </div>
                                </div>

                                <button
                                    className="theme-btn btn-style-one"
                                    onClick={() => signOut({ callbackUrl: '/' })}
                                    title="Logout"
                                >
                                    <span className="mr-1">Logout</span>
                                    <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;
