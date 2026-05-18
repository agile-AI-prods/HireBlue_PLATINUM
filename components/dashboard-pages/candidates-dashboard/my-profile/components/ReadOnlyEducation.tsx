"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface Education {
    id: string;
    degree: string;
    institution: string;
    startDate: string;
    endDate: string;
    description?: string;
}

interface ReadOnlyEducationProps {
    onEditClick: () => void;
}

const ReadOnlyEducation: React.FC<ReadOnlyEducationProps> = ({ onEditClick }) => {
    const { data: session } = useSession();
    const [educations, setEducations] = useState<Education[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (session?.user?.id) {
            fetchEducations();
        }
    }, [session?.user?.id]);

    const fetchEducations = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/candidates', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                const candidate = data.data;
                if (candidate?.educations) {
                    setEducations(candidate.educations);
                }
            }
        } catch (error) {
            console.error('Error fetching educations:', error);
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
                    <i className="la la-graduation-cap me-2"></i>Education History ({educations.length})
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
                {educations.length === 0 ? (
                    <div className="text-center py-4">
                        <i className="la la-graduation-cap text-muted" style={{ fontSize: '48px' }}></i>
                        <p className="text-muted mt-2 mb-3">No education history added yet</p>
                        <button
                            onClick={onEditClick}
                            className="btn btn-primary btn-sm"
                        >
                            <i className="la la-plus me-1"></i>
                            Add Education
                        </button>
                    </div>
                ) : (
                    <div className="education-list">
                        {educations.map((education, index) => (
                            <div key={education.id} className={`education-item ${index !== educations.length - 1 ? 'border-bottom pb-3 mb-3' : ''}`}>
                                <div className="d-flex justify-content-between align-items-start">
                                    <div className="flex-grow-1">
                                        <h6 className="mb-1 dark:text-white">{education.degree}</h6>
                                        <p className="text-primary mb-1">{education.institution}</p>
                                        <p className="text-muted small mb-2">
                                            {formatDate(education.startDate)} - {education.endDate ? formatDate(education.endDate) : 'Present'}
                                        </p>
                                        {education.description && (
                                            <p className="text-muted small mb-0">{education.description}</p>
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

export default ReadOnlyEducation;
