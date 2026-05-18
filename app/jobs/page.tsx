"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Dynamic imports for better performance
const EmployerJobManagementView = dynamic(() => import("@/components/job-listing-pages/EmployerJobManagementView"), {
  loading: () => <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
});

const CandidateJobSearchView = dynamic(() => import("@/components/job-listing-pages/CandidateJobSearchView"), {
  loading: () => <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
});

const PublicJobSearchView = dynamic(() => import("@/components/job-listing-pages/PublicJobSearchView"), {
  loading: () => <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
});


export default function JobsPage() {
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status !== "loading") {
      setIsLoading(false);
    }
  }, [status]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading jobs...</p>
        </div>
      </div>
    );
  }

  // Role-based rendering
  if (session?.user?.role === 'employer') {
    return <EmployerJobManagementView />;
  } else if (session?.user?.role === 'candidate') {
    return <CandidateJobSearchView />;
  } else {
    return <PublicJobSearchView />;
  }
}