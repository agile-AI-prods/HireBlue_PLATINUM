'use client';

import RoleGuard from '@/components/common/RoleGuard';
import AdminSidebar from './AdminSidebar';
import { useSelector } from 'react-redux';

interface AdminLayoutProps {
    children: React.ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
    const { adminSidebarCollapsed } = useSelector((state: any) => state.toggle);

    return (
        <RoleGuard allowedRoles={['admin']}>
            <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
                <AdminSidebar />
                <div
                    className="flex-1 overflow-x-hidden transition-all duration-300"
                    style={{
                        marginLeft: adminSidebarCollapsed ? '5rem' : '16rem', // w-20 = 5rem, w-64 = 16rem
                    }}
                >
                    {children}
                </div>
            </div>
        </RoleGuard>
    );
};

export default AdminLayout;

