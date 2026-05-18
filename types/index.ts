// Core HireBlue Types
export interface Job {
  id: number;
  logo: string;
  jobTitle: string;
  company: string;
  location: string;
  time: string;
  salary: string;
  jobType: Array<{
    styleClass: string;
    type: string;
  }>;
  category: string;
  description: string;
  requirements: string[];
  benefits: string[];
  postedDate: string;
  deadline?: string;
  isActive: boolean;
  totalSalary?: {
    min: number;
    max: number;
  };
  tag?: string;
  link?: string;
  website?: string;
  email?: string;
  phone?: string;
  experience?: string;
  qualification?: string;
  skills?: string[];
  [key: string]: any; // Allow additional properties
}

export interface Candidate {
  id: number;
  avatar: string;
  name: string;
  designation: string;
  location: string;
  hourlyRate: string;
  tags: string[];
  destination: {
    country: string;
    city: string;
  };
  category: string;
  gender: string;
  created_at: string;
  experience: string;
  qualification: string;
  isActive?: boolean;
  fitScore?: number;
}

export interface Employer {
  id: number;
  img: string;
  name: string;
  location: string;
  jobNumber: string;
  jobType: string;
  phone: string;
  email: string;
  website?: string;
  description?: string;
  foundationDate: {
    min: number;
    max: number;
  };
  destination?: {
    min: number;
    max: number;
  };
  category: string;
  isVerified?: boolean;
  rating?: number;
  jobsPosted?: number;
  isActive?: boolean;
  bgColor?: string;
  isFeatured?: boolean;
  jobDetails?: string;
}

export interface User {
  id: string;
  email: string;
  role: 'candidate' | 'employer' | 'admin';
  profile: Candidate | Employer;
  createdAt: Date;
  lastLogin: Date;
  isActive: boolean;
}

// UI Component Types
export interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  href?: string;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  role: 'candidate' | 'employer';
  agreeToTerms: boolean;
}

export interface JobSearchForm {
  keywords: string;
  location: string;
  category: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType: string[];
  experience: string;
}

// Navigation Types
export interface MenuItem {
  label: string;
  href: string;
  icon?: string;
  children?: MenuItem[];
  isExternal?: boolean;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
  isActive?: boolean;
}

// Dashboard Types
export interface DashboardStats {
  totalJobs: number;
  totalCandidates: number;
  totalEmployers: number;
  totalPlacements: number;
  monthlyGrowth: number;
  conversionRate: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }[];
}

// Filter Types
export interface FilterOptions {
  categories: string[];
  locations: string[];
  salaryRanges: { min: number; max: number; label: string }[];
  experienceLevels: string[];
  jobTypes: string[];
  skills: string[];
}

// Search Types
export interface SearchFilters {
  query?: string;
  location?: string;
  category?: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType?: string[];
  experience?: string;
  skills?: string[];
  sortBy?: 'relevance' | 'date' | 'salary' | 'company';
  sortOrder?: 'asc' | 'desc';
}

// Notification Types
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  actionUrl?: string;
}

// Analytics Types
export interface AnalyticsData {
  pageViews: number;
  uniqueVisitors: number;
  bounceRate: number;
  averageSessionDuration: number;
  topPages: { path: string; views: number }[];
  trafficSources: { source: string; percentage: number }[];
}
