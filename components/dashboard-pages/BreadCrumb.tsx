'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import NotificationSystem from "../common/NotificationSystem";

const BreadCrumb = ({ title = "" }) => {
  const { data: session } = useSession();
  const pathname = usePathname();
  const pathSegments = pathname.split('/').filter(Boolean);

  // Admin dashboard specific breadcrumb
  if (pathname.startsWith('/admin')) {
    return (
      <div className="breadcrumb-content">
        <div className="breadcrumb-left">
          <h2 className="dark:text-white">{title}</h2>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb dark:text-gray-300">
              <li className="breadcrumb-item">
                <Link href="/admin/dashboard" className="dark:text-gray-400 dark:hover:text-white">Admin Dashboard</Link>
              </li>
              {pathSegments.slice(1).map((segment, index) => {
                const href = '/admin/' + pathSegments.slice(1, index + 2).join('/');
                const isLast = index === pathSegments.slice(1).length - 1;
                const displayName = segment.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

                return (
                  <li key={href} className={`breadcrumb-item ${isLast ? 'active dark:text-white' : ''}`}>
                    {isLast ? displayName : <Link href={href} className="dark:text-gray-400 dark:hover:text-white">{displayName}</Link>}
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
        <div className="breadcrumb-right">
          <div className="quick-actions">
            <Link href="/admin/dashboard" className="btn btn-outline-primary btn-sm me-2 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-400 dark:hover:text-white">
              <i className="la la-home"></i> Dashboard
            </Link>
            <Link href="/admin/users" className="btn btn-outline-secondary btn-sm me-2 dark:border-gray-400 dark:text-gray-400 dark:hover:bg-gray-400 dark:hover:text-white">
              <i className="la la-users"></i> Users
            </Link>
            <Link href="/admin/analytics" className="btn btn-outline-success btn-sm dark:border-green-400 dark:text-green-400 dark:hover:bg-green-400 dark:hover:text-white">
              <i className="la la-chart-bar"></i> Analytics
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Recruiter dashboard specific breadcrumb with notifications
  if (pathname.startsWith('/recruiters-dashboard')) {
    return (
      <div className="upper-title-box d-flex justify-content-between align-items-center dark:bg-gray-900">
        <div>
          <h3 className="dark:text-white">{title}</h3>
          <div className="text dark:text-gray-300">Ready to jump back in?</div>
        </div>
        <div className="breadcrumb-actions d-flex align-items-center gap-3">
          {session?.user && (
            <NotificationSystem className="me-2" />
          )}
          <div className="quick-actions">
            <Link href="/recruiters-dashboard/candidate-search" className="btn btn-outline-primary btn-sm me-2">
              <i className="la la-search"></i> Search
            </Link>
            <Link href="/recruiters-dashboard/unified-pipeline" className="btn btn-outline-success btn-sm">
              <i className="la la-sitemap"></i> Pipeline
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Default breadcrumb for other pages
  return (
    <div className="upper-title-box dark:bg-gray-900">
      <h3 className="dark:text-white">{title}</h3>
      <div className="text dark:text-gray-300">Ready to jump back in?</div>
    </div>
  );
};

export default BreadCrumb;
