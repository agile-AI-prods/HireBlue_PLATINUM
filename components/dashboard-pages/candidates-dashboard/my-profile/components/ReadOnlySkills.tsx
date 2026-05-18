"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface Skill {
    id: string;
    name: string;
    level?: string;
}

interface ReadOnlySkillsProps {
    onEditClick: () => void;
}

const ReadOnlySkills: React.FC<ReadOnlySkillsProps> = ({ onEditClick }) => {
    const { data: session } = useSession();
    const [skills, setSkills] = useState<Skill[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (session?.user?.id) {
            fetchSkills();
        }
    }, [session?.user?.id]);

    const fetchSkills = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/candidates', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                const candidate = data.data;
                if (candidate?.skills) {
                    setSkills(candidate.skills);
                }
            }
        } catch (error) {
            console.error('Error fetching skills:', error);
        } finally {
            setLoading(false);
        }
    };

    const getSkillBadgeColor = (level?: string) => {
        switch (level?.toLowerCase()) {
            case 'expert':
                return 'bg-success';
            case 'advanced':
                return 'bg-info';
            case 'intermediate':
                return 'bg-warning';
            case 'beginner':
                return 'bg-secondary';
            default:
                return 'bg-primary';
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
                    <i className="la la-tools me-2"></i>Skills & Expertise ({skills.length})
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
                {skills.length === 0 ? (
                    <div className="text-center py-4">
                        <i className="la la-tools text-muted" style={{ fontSize: '48px' }}></i>
                        <p className="text-muted mt-2 mb-3">No skills added yet</p>
                        <button
                            onClick={onEditClick}
                            className="btn btn-primary btn-sm"
                        >
                            <i className="la la-plus me-1"></i>
                            Add Skills
                        </button>
                    </div>
                ) : (
                    <div className="skills-display">
                        <div className="d-flex flex-wrap gap-2">
                            {skills.map((skill) => (
                                <span
                                    key={skill.id}
                                    className={`badge ${getSkillBadgeColor(skill.level)} fs-6 px-3 py-2`}
                                >
                                    {skill.name}
                                    {skill.level && (
                                        <small className="ms-1 opacity-75">
                                            ({skill.level})
                                        </small>
                                    )}
                                </span>
                            ))}
                        </div>
                        <div className="mt-3 pt-3 border-top">
                            <small className="text-muted">
                                <i className="la la-info-circle me-1"></i>
                                Skills are used for job matching and employer searches
                            </small>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReadOnlySkills;
