"use client";
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const RoleRedirect = () => {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === 'loading') return; // Still loading

        if (!session) {
            router.push('/login');
            return;
        }

        // Role-based redirects
        switch (session.user.role) {
            case 'admin':
                router.push('/admin/dashboard');
                break;
            case 'recruiter':
                router.push('/recruiters-dashboard/dashboard');
                break;
            case 'employer':
                router.push('/employers-dashboard/dashboard');
                break;
            case 'candidate':
                router.push('/candidates-dashboard/dashboard');
                break;
            default:
                router.push('/');
                break;
        }
    }, [session, status, router]);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 dark:text-gray-400">Redirecting to your dashboard...</p>
            </div>
        </div>
    );
};

export default RoleRedirect;
