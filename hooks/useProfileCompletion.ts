"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface ProfileCompletionData {
  percentage: number;
  status: string;
  isLoading: boolean;
  needsCompletion: boolean;
  checkAndPrompt: (action?: string) => Promise<boolean>; // Returns true if action can proceed
}

export const useProfileCompletion = (): ProfileCompletionData => {
  const { data: session } = useSession();
  const [percentage, setPercentage] = useState(0);
  const [status, setStatus] = useState('incomplete');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) {
      fetchCompletionStatus();
    }
  }, [session?.user?.id]);

  const fetchCompletionStatus = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/candidates', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        const candidate = data.data;
        if (candidate) {
          setPercentage(candidate.profileCompletion || 0);
          setStatus(candidate.profileCompletionStatus || 'incomplete');
        }
      }
    } catch (error) {
      console.error('Error fetching completion status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkAndPrompt = async (action = 'apply_job'): Promise<boolean> => {
    // Refresh latest status
    await fetchCompletionStatus();
    
    // Allow if profile is application ready
    if (status === 'application_ready') {
      return true;
    }
    
    // For basic profile, allow but could show enhancement prompt
    if (status === 'basic' && action === 'apply_job') {
      // You could trigger a modal here for enhancement
      return true;
    }
    
    // Block if incomplete
    if (status === 'incomplete' || percentage < 45) {
      // You could trigger a completion modal here
      return false;
    }
    
    return true;
  };

  return {
    percentage,
    status,
    isLoading,
    needsCompletion: status !== 'application_ready',
    checkAndPrompt
  };
};

export default useProfileCompletion;
