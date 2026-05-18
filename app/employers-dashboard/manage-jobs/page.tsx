"use client";
import ManageJobs from "@/components/dashboard-pages/employers-dashboard/manage-jobs";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";

function ManageJobsContent() {
  const searchParams = useSearchParams();
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  useEffect(() => {
    const posted = searchParams.get('posted');
    if (posted) {
      setShowSuccessMessage(true);
      // Hide the message after 5 seconds
      const timer = setTimeout(() => {
        setShowSuccessMessage(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  return (
    <>
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
          <div className="flex items-center">
            <span>Job posted successfully!</span>
            <button
              onClick={() => setShowSuccessMessage(false)}
              className="ml-4 text-white hover:text-gray-200"
            >
              ×
            </button>
          </div>
        </div>
      )}
      <ManageJobs />
    </>
  );
}

export default function ManageJobsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ManageJobsContent />
    </Suspense>
  );
}

