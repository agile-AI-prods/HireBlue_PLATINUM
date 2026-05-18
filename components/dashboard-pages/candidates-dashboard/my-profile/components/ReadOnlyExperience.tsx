"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface Experience {
    id: string;
    jobTitle: string;
    company: string;
    startDate: string;
    endDate: string;
    description?: string;
    location?: string;
}

interface ReadOnlyExperienceProps {
    onEditClick: () => void;
}

const ReadOnlyExperience: React.FC<ReadOnlyExperienceProps> = ({ onEditClick }) => {
    const { data: session } = useSession();
    const [experiences, setExperiences] = useState<Experience[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (session?.user?.id) {
            fetchExperiences();
        }
    }, [session?.user?.id]);

    const fetchExperiences = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/candidates', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                const candidate = data.data;
                if (candidate?.experiences) {
                    setExperiences(candidate.experiences);
                }
            }
        } catch (error) {
            console.error('Error fetching experiences:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short'
        });
    };

    const calculateDuration = (startDate: string, endDate: string) => {
        const start = new Date(startDate);
        const end = endDate ? new Date(endDate) : new Date();
        const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());

        if (months < 12) {
            return `${months} month${months !== 1 ? 's' : ''}`;
        } else {
            const years = Math.floor(months / 12);
            const remainingMonths = months % 12;
            let duration = `${years} year${years !== 1 ? 's' : ''}`;
            if (remainingMonths > 0) {
                duration += ` ${remainingMonths} month${remainingMonths !== 1 ? 's' : ''}`;
            }
            return duration;
        }
    };

    if (loading) {
        return (
            <div className="text-center py-3">
                <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
            </div>
        );
    }

    return (
        <div className="card mb-4 dark:bg-gray-800">
            <div className="card-header dark:bg-gray-700 d-flex justify-content-between align-items-center">
                <h6 className="mb-0 dark:text-white">
                    <i className="la la-briefcase me-2"></i>Work Experience ({experiences.length})
                </h6>
                <button
                    onClick={onEditClick}
                    className="btn btn-outline-primary btn-sm"
                >
                    <i className="la la-edit me-1"></i>
                    Edit
                </button>
            </div>
            <div className="card-body">
                {experiences.length === 0 ? (
                    <div className="text-center py-4">
                        <i className="la la-briefcase text-muted" style={{ fontSize: '48px' }}></i>
                        <p className="text-muted mt-2 mb-3">No work experience added yet</p>
                        <button
                            onClick={onEditClick}
                            className="btn btn-primary btn-sm"
                        >
                            <i className="la la-plus me-1"></i>
                            Add Experience
                        </button>
                    </div>
                ) : (
                    <div className="experience-list">
                        {experiences.map((experience, index) => (
                            <div key={experience.id} className={`experience-item ${index !== experiences.length - 1 ? 'border-bottom pb-3 mb-3' : ''}`}>
                                <div className="d-flex justify-content-between align-items-start">
                                    <div className="flex-grow-1">
                                        <h6 className="mb-1 dark:text-white">{experience.jobTitle}</h6>
                                        <p className="text-primary mb-1">{experience.company}</p>
                                        <div className="d-flex align-items-center gap-3 mb-2">
                                            <p className="text-muted small mb-0">
                                                {formatDate(experience.startDate)} - {experience.endDate ? formatDate(experience.endDate) : 'Present'}
                                            </p>
                                            <span className="badge bg-secondary small">
                                                {calculateDuration(experience.startDate, experience.endDate || '')}
                                            </span>
                                        </div>
                                        {experience.location && (
                                            <p className="text-muted small mb-2">
                                                <i className="la la-map-marker me-1"></i>
                                                {experience.location}
                                            </p>
                                        )}
                                        {experience.description && (
                                            <p className="text-muted small mb-0">{experience.description}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReadOnlyExperience;
