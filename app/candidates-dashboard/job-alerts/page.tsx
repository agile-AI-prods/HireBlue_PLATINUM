import JobAlerts from "@/components/dashboard-pages/candidates-dashboard/job-alerts";

export const metadata = {
  title: "My Job Alerts || HireBlue Lion - Compliance-First Staffing Platform",
  description: "HireBlue Lion - Compliance-First Staffing Platform",
};

const index = () => {
  return (
    <>
      <JobAlerts />
    </>
  );
};

export default index;
