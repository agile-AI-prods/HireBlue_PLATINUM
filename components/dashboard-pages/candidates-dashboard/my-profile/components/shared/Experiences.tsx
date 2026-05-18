"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Experience {
    id: string;
    company: string;
    title: string;
    location?: string;
    startDate?: Date | null;
    endDate?: Date | null;
    isCurrent?: boolean;
    description?: string;
}

const Experiences = () => {
    const { data: session } = useSession();
    const [experiences, setExperiences] = useState<Experience[]>([]);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [editing, setEditing] = useState<string | null>(null);
    const [newExperience, setNewExperience] = useState({
        company: '',
        title: '',
        location: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
        description: ''
    });

    useEffect(() => {
        if (session?.user?.id) {
            fetchExperiences();
        }
    }, [session?.user?.id]);

    const fetchExperiences = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/experience', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setExperiences(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching experiences:', error);
        } finally {
            setLoading(false);
        }
    };

    const addExperience = async () => {
        if (!newExperience.company.trim() || !newExperience.title.trim()) return;

        setAdding(true);
        try {
            const response = await fetch('/api/experience', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    ...newExperience,
                    startDate: newExperience.startDate || null,
                    endDate: newExperience.isCurrent ? null : (newExperience.endDate || null)
                })
            });

            if (response.ok) {
                setNewExperience({
                    company: '',
                    title: '',
                    location: '',
                    startDate: '',
                    endDate: '',
                    isCurrent: false,
                    description: ''
                });
                await fetchExperiences();
            }
        } catch (error) {
            console.error('Error adding experience:', error);
        } finally {
            setAdding(false);
        }
    };

    const updateExperience = async (experienceId: string, updates: Partial<Experience>) => {
        try {
            const response = await fetch(`/api/experience/${experienceId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(updates)
            });

            if (response.ok) {
                setEditing(null);
                await fetchExperiences();
            }
        } catch (error) {
            console.error('Error updating experience:', error);
        }
    };

    const deleteExperience = async (experienceId: string) => {
        if (!confirm('Are you sure you want to delete this work experience?')) return;

        try {
            const response = await fetch(`/api/experience/${experienceId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (response.ok) {
                await fetchExperiences();
            }
        } catch (error) {
            console.error('Error deleting experience:', error);
        }
    };

    const formatDate = (dateString: string | Date | null) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short'
        });
    };

    const calculateDuration = (startDate: string | Date | null, endDate: string | Date | null, isCurrent: boolean) => {
        if (!startDate) return '';

        const start = new Date(startDate);
        const end = isCurrent ? new Date() : (endDate ? new Date(endDate) : new Date());

        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));

        if (diffMonths < 12) {
            return `${diffMonths} month${diffMonths !== 1 ? 's' : ''}`;
        } else {
            const years = Math.floor(diffMonths / 12);
            const months = diffMonths % 12;
            return `${years} year${years !== 1 ? 's' : ''}${months > 0 ? ` ${months} month${months !== 1 ? 's' : ''}` : ''}`;
        }
    };

    if (loading) {
        return (
            <div className="text-center py-3">
                <div className="spinner-border spinner-border-sm" role="status">
                    <span className="visually-hidden">Loading experiences...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="experience-manager">
            {/* Add New Experience Form */}
            <div className="add-experience-form mb-4 p-3 border rounded dark:border-gray-600">
                <h6 className="mb-3 dark:text-white">
                    <i className="la la-plus-circle me-2"></i>Add Work Experience
                </h6>
                <div className="row g-2">
                    <div className="col-md-6">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Company Name *"
                            value={newExperience.company}
                            onChange={(e) => setNewExperience(prev => ({ ...prev, company: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-6">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Job Title *"
                            value={newExperience.title}
                            onChange={(e) => setNewExperience(prev => ({ ...prev, title: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-4">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Location"
                            value={newExperience.location}
                            onChange={(e) => setNewExperience(prev => ({ ...prev, location: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-4">
                        <input
                            type="month"
                            className="form-control"
                            placeholder="Start Date"
                            value={newExperience.startDate}
                            onChange={(e) => setNewExperience(prev => ({ ...prev, startDate: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-4">
                        <input
                            type="month"
                            className="form-control"
                            placeholder="End Date"
                            value={newExperience.endDate}
                            onChange={(e) => setNewExperience(prev => ({ ...prev, endDate: e.target.value }))}
                            disabled={newExperience.isCurrent}
                        />
                    </div>
                    <div className="col-12">
                        <div className="form-check mb-2">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="isCurrent"
                                checked={newExperience.isCurrent}
                                onChange={(e) => setNewExperience(prev => ({ ...prev, isCurrent: e.target.checked, endDate: e.target.checked ? '' : prev.endDate }))}
                            />
                            <label className="form-check-label" htmlFor="isCurrent">
                                I currently work here
                            </label>
                        </div>
                    </div>
                    <div className="col-12">
                        <textarea
                            className="form-control"
                            rows={3}
                            placeholder="Job description and key achievements"
                            value={newExperience.description}
                            onChange={(e) => setNewExperience(prev => ({ ...prev, description: e.target.value }))}
                        />
                    </div>
                    <div className="col-12">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={addExperience}
                            disabled={adding || !newExperience.company.trim() || !newExperience.title.trim()}
                        >
                            {adding ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Adding...
                                </>
                            ) : (
                                <>
                                    <i className="la la-plus me-2"></i>
                                    Add Experience
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Experience List */}
            {experiences.length > 0 ? (
                <div className="resume-outer theme-green">
                    <div className="upper-title">
                        <h4 className="dark:text-white">Work Experience ({experiences.length})</h4>
                    </div>

                    {experiences.map((exp) => (
                        <div key={exp.id} className="resume-block">
                            <div className="inner">
                                <span className="name bg-success text-white">
                                    {exp.company.charAt(0).toUpperCase()}
                                </span>
                                <div className="title-box">
                                    <div className="info-box">
                                        <h3 className="dark:text-white">{exp.title}</h3>
                                        <span className="text-muted">
                                            {exp.company}{exp.location && ` • ${exp.location}`}
                                        </span>
                                    </div>
                                    <div className="edit-box">
                                        <span className="year">
                                            {exp.startDate ? formatDate(exp.startDate) : 'N/A'} - {exp.isCurrent ? 'Present' : (exp.endDate ? formatDate(exp.endDate) : 'N/A')}
                                            <small className="d-block text-muted">
                                                {calculateDuration(exp.startDate || null, exp.endDate || null, exp.isCurrent || false)}
                                            </small>
                                        </span>
                                        <div className="edit-btns">
                                            <button onClick={() => setEditing(exp.id)}>
                                                <span className="la la-pencil"></span>
                                            </button>
                                            <button onClick={() => deleteExperience(exp.id)}>
                                                <span className="la la-trash"></span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                {exp.description && (
                                    <div className="text">
                                        {exp.description}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-5">
                    <i className="la la-briefcase fs-1 text-muted mb-3 d-block"></i>
                    <h6 className="text-muted">No work experience added yet</h6>
                    <p className="text-muted small">
                        Add your work history to showcase your professional background
                    </p>
                </div>
            )}
        </div>
    );
};

export default Experiences;
