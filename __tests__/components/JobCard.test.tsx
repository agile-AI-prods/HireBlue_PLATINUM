import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import JobCard from '@/components/common/JobCard'

// Mock Next.js Link component
jest.mock('next/link', () => {
    return ({ children, href }: { children: React.ReactNode; href: string }) => {
        return <a href={href}>{children}</a>
    }
})

const mockJob = {
    id: 'job-123',
    title: 'Senior Electrician',
    trade: 'Electrician',
    industry: 'Construction',
    location: 'Austin, TX',
    description: 'We are looking for an experienced electrician...',
    salaryMin: 25,
    salaryMax: 35,
    payType: 'hourly' as const,
    companyName: 'ABC Construction',
    companyLogo: 'https://example.com/logo.png',
    postedAt: '2024-01-15T10:00:00Z',
    matchScore: 85,
    isUrgent: true,
    isFeatured: false,
    jobType: 'Full-time',
    experienceLevel: 'Senior'
}

const mockFormatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
}

const mockFormatSalary = (min: number, max: number, payType: string) => {
    return `$${min}-${max}/${payType === 'hourly' ? 'hr' : 'yr'}`
}

describe('JobCard Component', () => {
    it('renders job information correctly', () => {
        render(
            <JobCard
                job={mockJob}
                formatDate={mockFormatDate}
                formatSalary={mockFormatSalary}
            />
        )

        expect(screen.getByText('Senior Electrician')).toBeInTheDocument()
        expect(screen.getByText('ABC Construction')).toBeInTheDocument()
        expect(screen.getByText('Austin, TX')).toBeInTheDocument()
        expect(screen.getByText('Full-time')).toBeInTheDocument()
        expect(screen.getByText('85% match')).toBeInTheDocument()
    })

    it('renders company logo when provided', () => {
        render(
            <JobCard
                job={mockJob}
                formatDate={mockFormatDate}
                formatSalary={mockFormatSalary}
            />
        )

        const logo = screen.getByAltText('ABC Construction')
        expect(logo).toBeInTheDocument()
        expect(logo).toHaveAttribute('src', 'https://example.com/logo.png')
    })

    it('renders company initial when no logo provided', () => {
        const jobWithoutLogo = { ...mockJob, companyLogo: undefined }

        render(
            <JobCard
                job={jobWithoutLogo}
                formatDate={mockFormatDate}
                formatSalary={mockFormatSalary}
            />
        )

        expect(screen.getByText('A')).toBeInTheDocument() // First letter of company name
    })

    it('shows urgent badge when job is urgent', () => {
        render(
            <JobCard
                job={mockJob}
                formatDate={mockFormatDate}
                formatSalary={mockFormatSalary}
            />
        )

        expect(screen.getByText('Urgent')).toBeInTheDocument()
    })

    it('shows featured badge when job is featured', () => {
        const featuredJob = { ...mockJob, isFeatured: true }

        render(
            <JobCard
                job={featuredJob}
                formatDate={mockFormatDate}
                formatSalary={mockFormatSalary}
            />
        )

        expect(screen.getByText('Private')).toBeInTheDocument()
    })

    it('shows signup prompt when showSignupPrompt is true', () => {
        render(
            <JobCard
                job={mockJob}
                showSignupPrompt={true}
                formatDate={mockFormatDate}
                formatSalary={mockFormatSalary}
            />
        )

        expect(screen.getByText('Sign up to see match')).toBeInTheDocument()
    })

    it('hides match score when showMatchScore is false', () => {
        render(
            <JobCard
                job={mockJob}
                showMatchScore={false}
                formatDate={mockFormatDate}
                formatSalary={mockFormatSalary}
            />
        )

        expect(screen.queryByText('85% match')).not.toBeInTheDocument()
    })

    it('renders job link correctly', () => {
        render(
            <JobCard
                job={mockJob}
                formatDate={mockFormatDate}
                formatSalary={mockFormatSalary}
            />
        )

        const jobLink = screen.getByRole('link', { name: 'Senior Electrician' })
        expect(jobLink).toHaveAttribute('href', '/jobs/job-123')
    })

    it('formats salary correctly', () => {
        render(
            <JobCard
                job={mockJob}
                formatDate={mockFormatDate}
                formatSalary={mockFormatSalary}
            />
        )

        expect(screen.getByText('$25-35/hr')).toBeInTheDocument()
    })

    it('formats date correctly', () => {
        render(
            <JobCard
                job={mockJob}
                formatDate={mockFormatDate}
                formatSalary={mockFormatSalary}
            />
        )

        expect(screen.getByText('1/15/2024')).toBeInTheDocument()
    })
})
