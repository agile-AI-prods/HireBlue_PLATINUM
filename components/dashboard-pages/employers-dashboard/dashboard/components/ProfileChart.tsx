"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface AnalyticsData {
  profileViews: {
    total: number;
    monthly: Array<{ month: string; views: number }>;
  };
}

const ProfileChart = () => {
  const { data: session } = useSession();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeFrame, setTimeFrame] = useState('6');

  useEffect(() => {
    if (session?.user?.id) {
      fetchAnalytics();
    }
  }, [session?.user?.id, timeFrame]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/employers/analytics?timeFrame=${timeFrame}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const result = await response.json();
        setAnalyticsData(result.data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: '#1967d2',
        padding: 10,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="tabs-box dark:text-white">
        <div className="widget-title">
          <h4 className="dark:text-white">Your Profile Views</h4>
        </div>
        <div className="widget-content text-center py-4">
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading analytics...</span>
          </div>
        </div>
      </div>
    );
  }

  const labels = analyticsData?.profileViews.monthly.map(m => m.month) || [];
  const data = {
    labels,
    datasets: [
      {
        label: "Profile Views",
        data: analyticsData?.profileViews.monthly.map(m => m.views) || [],
        borderColor: "#1967d2",
        backgroundColor: "#1967d2",
        fill: false,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="tabs-box dark:text-white">
      <div className="widget-title">
        <h4 className="dark:text-white">Your Profile Views</h4>
        <div className="chosen-outer">
          <select
            className="chosen-single form-select"
            value={timeFrame}
            onChange={(e) => setTimeFrame(e.target.value)}
          >
            <option value="6">Last 6 Months</option>
            <option value="12">Last 12 Months</option>
            <option value="24">Last 24 Months</option>
          </select>
        </div>
      </div>
      {/* End widget top bar */}

      <div className="widget-content dark:text-white">
        {analyticsData && analyticsData.profileViews.monthly.length > 0 ? (
          <Line options={options} data={data} />
        ) : (
          <div className="text-center py-5">
            <p className="text-muted">No profile view data available yet.</p>
            <small className="text-muted">
              Profile views will be tracked as candidates discover your company.
            </small>
          </div>
        )}
      </div>
      {/* End  profile chart */}
    </div>
  );
};

export default ProfileChart;
