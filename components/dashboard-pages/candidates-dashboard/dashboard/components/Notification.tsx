"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface DashboardStats {
  profile: {
    firstName: string;
    lastName: string;
    profileCompletion: number;
    profileCompletionStatus: string;
  };
  appliedJobs: number;
  recentApplications: any[];
  completionBreakdown: {
    basicInfo: boolean;
    license: boolean;
    education: boolean;
    experience: boolean;
    skills: boolean;
    documents: boolean;
  };
}

const Notification = () => {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) {
      fetchStats();
    }
  }, [session?.user?.id]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/candidates/dashboard-stats', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateNotifications = () => {
    if (!stats) return [];

    const notifications = [];
    const firstName = stats.profile.firstName || 'User';

    // Profile completion notifications
    if (stats.profile.profileCompletion < 100) {
      if (!stats.completionBreakdown.license) {
        notifications.push({
          id: 'license',
          type: 'warning',
          icon: 'flaticon-file',
          message: `Complete your license verification to improve job matching`,
          time: 'Profile setup'
        });
      }

      if (!stats.completionBreakdown.experience) {
        notifications.push({
          id: 'experience',
          type: 'info',
          icon: 'flaticon-briefcase',
          message: `Add your work experience to attract employers`,
          time: 'Profile setup'
        });
      }

      if (!stats.completionBreakdown.skills) {
        notifications.push({
          id: 'skills',
          type: 'info',
          icon: 'flaticon-skills',
          message: `Add skills to your profile for better job recommendations`,
          time: 'Profile setup'
        });
      }
    }

    // Application notifications
    if (stats.appliedJobs === 0) {
      notifications.push({
        id: 'first-application',
        type: 'success',
        icon: 'flaticon-briefcase',
        message: `Start applying to jobs to kickstart your career!`,
        time: 'Getting started'
      });
    } else {
      notifications.push({
        id: 'applications',
        type: 'success',
        icon: 'flaticon-briefcase',
        message: `You have applied to ${stats.appliedJobs} job${stats.appliedJobs > 1 ? 's' : ''}`,
        time: 'Recent activity'
      });
    }

    // Profile completion success
    if (stats.profile.profileCompletion >= 100) {
      notifications.push({
        id: 'profile-complete',
        type: 'success',
        icon: 'flaticon-user-check',
        message: `Congratulations! Your profile is 100% complete`,
        time: 'Achievement'
      });
    } else if (stats.profile.profileCompletion >= 45) {
      notifications.push({
        id: 'basic-complete',
        type: 'success',
        icon: 'flaticon-user',
        message: `Your basic profile is complete. Consider adding more details for better matches`,
        time: 'Profile milestone'
      });
    }

    return notifications.slice(0, 5); // Show max 5 notifications
  };

  if (loading) {
    return (
      <ul className="notification-list">
        <li>
          <div className="text-center py-3">
            <div className="spinner-border spinner-border-sm" role="status">
              <span className="sr-only">Loading notifications...</span>
            </div>
          </div>
        </li>
      </ul>
    );
  }

  const notifications = generateNotifications();

  if (notifications.length === 0) {
    return (
      <ul className="notification-list">
        <li>
          <span className="icon flaticon-bell"></span>
          <div className="text-muted">
            <strong>All caught up!</strong><br />
            <small>No new notifications</small>
          </div>
        </li>
      </ul>
    );
  }

  return (
    <ul className="notification-list">
      {notifications.map((notification) => (
        <li key={notification.id} className={notification.type}>
          <span className={`icon ${notification.icon}`}></span>
          <div>
            <strong>{notification.message}</strong><br />
            <small className="text-muted">{notification.time}</small>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default Notification;