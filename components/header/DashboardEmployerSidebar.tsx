'use client'

import Link from "next/link";
import { useEffect } from "react";
import employerMenuData from "../../data/employerMenuData";
import { isActiveLink } from "../../utils/linkActiveChecker";
import { useSession, signOut } from "next-auth/react";
import SmartJobWizardRouter from "../employers-dashboard/SmartJobWizardRouter";

import { useDispatch, useSelector } from "react-redux";
import { menuToggle } from "../../features/toggle/toggleSlice";
import { usePathname } from "next/navigation";

const DashboardEmployerSidebar = () => {
    const { data: session } = useSession();
    const { menu } = useSelector((state: any) => state.toggle);

    const dispatch = useDispatch();
    // menu togggle handler
    const menuToggleHandler = () => {
        console.log('Sidebar toggle clicked! Current menu:', menu);
        dispatch(menuToggle());
    };

    // Update dashboard padding based on sidebar state
    useEffect(() => {
        const dashboard = document.querySelector('.dashboard');
        if (dashboard) {
            (dashboard as HTMLElement).style.transition = 'padding-left 300ms ease';
            if (menu) {
                (dashboard as HTMLElement).style.paddingLeft = 'var(--sidebar-width)';
            } else {
                (dashboard as HTMLElement).style.paddingLeft = '0';
            }
        }
    }, [menu]);

    // Filter menu items - remove "Complete Setup", "Logout", and "Delete Profile" from main nav
    const filteredMenuData = employerMenuData.filter(item => {
        // Hide these items - handled separately
        if (item.routePath === "/employers-dashboard/onboarding" ||
            item.name === "Logout" ||
            item.name === "Delete Profile") {
            return false;
        }
        return true;
    });

    return (
        <div
            className={`user-sidebar ${menu ? "sidebar_open" : ""} dark:bg-gray-900 dark:text-gray-100`}
            style={{
                transform: menu ? 'translateX(0)' : 'translateX(-100%)',
                transition: 'transform 300ms ease'
            }}
        >
            {/* Start sidebar close icon */}
            <div className="pro-header text-end pb-0 mb-0 show-1023">
                <div className="fix-icon" onClick={menuToggleHandler}>
                    <span className="flaticon-close"></span>
                </div>
            </div>
            {/* End sidebar close icon */}

            <div className="sidebar-inner dark:bg-gray-900 dark:text-gray-100">
                {/* User Profile Section at Top */}
                {session?.user && (
                    <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '20px',
                                fontWeight: 'bold',
                                color: 'white'
                            }}>
                                {session.user.name?.charAt(0).toUpperCase() || 'E'}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    color: 'white',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}>
                                    {session.user.name || 'Employer'}
                                </div>
                                <div style={{
                                    fontSize: '12px',
                                    color: 'rgba(255,255,255,0.7)',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}>
                                    {session.user.email}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <ul className="navigation">
                    {filteredMenuData.map((item) => (
                        <li
                            className={`${isActiveLink(item.routePath, usePathname())
                                ? "active"
                                : ""
                                } mb-1`}
                            key={item.id}
                        >
                            {item.name === "Smart Job Wizard" ? (
                                <SmartJobWizardRouter
                                    className="dark:text-white flex items-center w-full text-left"
                                ><a className="dark:text-white">
                                        <i className={`la ${item.icon} mr-4`}></i>
                                        {item.name}
                                    </a>
                                </SmartJobWizardRouter>
                            ) : (
                                <Link className="dark:text-white" href={item.routePath}>
                                    <i className={`la ${item.icon}`}></i>{" "}
                                    {item.name}
                                </Link>
                            )}
                        </li>
                    ))}
                </ul>

                {/* Logout Button at Bottom */}
                <div className="sidebar-footer" style={{
                    padding: '15px 20px',
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    marginTop: 'auto'
                }}>
                    <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        style={{
                            width: '100%',
                            padding: '10px 15px',
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '6px',
                            color: '#ef4444',
                            fontSize: '14px',
                            fontWeight: '500',
                            cursor: 'pointer',
                            transition: 'all 0.3s',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)';
                        }}
                    >
                        <i className="la la-sign-out"></i>
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DashboardEmployerSidebar;
