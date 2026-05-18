import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface EmployerStatus {
  onboardingComplete: boolean;
  profileCompletion: number;
  loading: boolean;
}

export const useEmployerStatus = (): EmployerStatus => {
  const { data: session } = useSession();
  const [status, setStatus] = useState<EmployerStatus>({
    onboardingComplete: false,
    profileCompletion: 0,
    loading: true
  });

  useEffect(() => {
    if (session?.user?.id && session?.user?.role === 'employer') {
      fetchEmployerStatus();
    } else {
      setStatus({
        onboardingComplete: false,
        profileCompletion: 0,
        loading: false
      });
    }
  }, [session?.user?.id, session?.user?.role]);

  const fetchEmployerStatus = async () => {
    try {
      const response = await fetch('/api/employers', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const result = await response.json();
        const employer = result.data;
        
        setStatus({
          onboardingComplete: employer?.onboardingComplete || false,
          profileCompletion: employer?.profileCompletion || 0,
          loading: false
        });
      } else {
        setStatus({
          onboardingComplete: false,
          profileCompletion: 0,
          loading: false
        });
      }
    } catch (error) {
      console.error('Error fetching employer status:', error);
      setStatus({
        onboardingComplete: false,
        profileCompletion: 0,
        loading: false
      });
    }
  };

  return status;
};
