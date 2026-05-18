"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface RoleGuardProps {
    allowedRoles: string[];
    children: React.ReactNode;
    fallback?: React.ReactNode;
    redirectTo?: string;
}

export default function RoleGuard({
    allowedRoles,
    children,
    fallback,
    redirectTo
}: RoleGuardProps) {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "loading") return; // Still loading

        if (!session) {
            // Not authenticated, redirect to login
            router.push("/login");
            return;
        }

        if (!allowedRoles.includes(session.user?.role || "")) {
            // Wrong role, redirect to appropriate dashboard or show fallback
            if (redirectTo) {
                router.push(redirectTo);
            } else {
                // Default redirects based on user role
                switch (session.user?.role) {
                    case "candidate":
                        router.push("/candidates-dashboard/dashboard");
                        break;
                    case "employer":
                        router.push("/employers-dashboard/dashboard");
                        break;
                    case "recruiter":
                        router.push("/recruiters-dashboard/dashboard");
                        break;
                    case "admin":
                        router.push("/admin/dashboard");
                        break;
                    default:
                        router.push("/");
                }
            }
            return;
        }
    }, [session, status, allowedRoles, router, redirectTo]);

    // Show loading while checking authentication
    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" role="status">
                        <span className="sr-only">Loading...</span>
                    </div>
                    <p className="mt-3 text-gray-600 dark:text-gray-300">Verifying access...</p>
                </div>
            </div>
        );
    }

    // Not authenticated
    if (!session) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <div className="text-red-500 text-6xl mb-4">🔒</div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Authentication Required</h2>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">Please log in to access this page.</p>
                    <button
                        onClick={() => router.push("/login")}
                        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    // Wrong role
    if (!allowedRoles.includes(session.user?.role || "")) {
        if (fallback) {
            return <>{fallback}</>;
        }

        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <div className="text-red-500 text-6xl mb-4">🚫</div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Access Denied</h2>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                        You don't have permission to access this page.
                        <br />
                        Required roles: {allowedRoles.join(", ")}
                        <br />
                        Your role: {session.user?.role}
                    </p>
                    <button
                        onClick={() => {
                            // Redirect to appropriate dashboard
                            switch (session.user?.role) {
                                case "candidate":
                                    router.push("/candidates-dashboard/dashboard");
                                    break;
                                case "employer":
                                    router.push("/employers-dashboard/dashboard");
                                    break;
                                case "recruiter":
                                    router.push("/recruiters-dashboard/dashboard");
                                    break;
                                case "admin":
                                    router.push("/admin/dashboard");
                                    break;
                                default:
                                    router.push("/");
                            }
                        }}
                        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    // Access granted
    return <>{children}</>;
}
