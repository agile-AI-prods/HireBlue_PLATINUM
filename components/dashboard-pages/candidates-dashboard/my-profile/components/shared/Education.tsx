"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Education {
    id: string;
    school: string;
    degree?: string;
    field?: string;
    startDate?: Date | null;
    endDate?: Date | null;
    isCurrent?: boolean;
    description?: string;
}

const Education = () => {
    const { data: session } = useSession();
    const [education, setEducation] = useState<Education[]>([]);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [editing, setEditing] = useState<string | null>(null);
    const [newEducation, setNewEducation] = useState({
        school: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
        description: ''
    });

    useEffect(() => {
        if (session?.user?.id) {
            fetchEducation();
        }
    }, [session?.user?.id]);

    const fetchEducation = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/education', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setEducation(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching education:', error);
        } finally {
            setLoading(false);
        }
    };

    const addEducation = async () => {
        if (!newEducation.school.trim()) return;

        setAdding(true);
        try {
            const response = await fetch('/api/education', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    ...newEducation,
                    startDate: newEducation.startDate || null,
                    endDate: newEducation.isCurrent ? null : (newEducation.endDate || null)
                })
            });

            if (response.ok) {
                setNewEducation({
                    school: '',
                    degree: '',
                    field: '',
                    startDate: '',
                    endDate: '',
                    isCurrent: false,
                    description: ''
                });
                await fetchEducation();
            }
        } catch (error) {
            console.error('Error adding education:', error);
        } finally {
            setAdding(false);
        }
    };

    const updateEducation = async (educationId: string, updates: Partial<Education>) => {
        try {
            const response = await fetch(`/api/education/${educationId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(updates)
            });

            if (response.ok) {
                setEditing(null);
                await fetchEducation();
            }
        } catch (error) {
            console.error('Error updating education:', error);
        }
    };

    const deleteEducation = async (educationId: string) => {
        if (!confirm('Are you sure you want to delete this education record?')) return;

        try {
            const response = await fetch(`/api/education/${educationId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (response.ok) {
                await fetchEducation();
            }
        } catch (error) {
            console.error('Error deleting education:', error);
        }
    };

    const formatDate = (dateString: string | Date | null) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short'
        });
    };

    if (loading) {
        return (
            <div className="text-center py-3">
                <div className="spinner-border spinner-border-sm" role="status">
                    <span className="visually-hidden">Loading education...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="education-manager">
            {/* Add New Education Form */}
            <div className="add-education-form mb-4 p-3 border rounded dark:border-gray-600">
                <h6 className="mb-3 dark:text-white">
                    <i className="la la-plus-circle me-2"></i>Add Education
                </h6>
                <div className="row g-2">
                    <div className="col-md-6">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="School/Institution *"
                            value={newEducation.school}
                            onChange={(e) => setNewEducation(prev => ({ ...prev, school: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-6">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Degree/Certificate"
                            value={newEducation.degree}
                            onChange={(e) => setNewEducation(prev => ({ ...prev, degree: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-6">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Field of Study"
                            value={newEducation.field}
                            onChange={(e) => setNewEducation(prev => ({ ...prev, field: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-3">
                        <input
                            type="month"
                            className="form-control"
                            placeholder="Start Date"
                            value={newEducation.startDate}
                            onChange={(e) => setNewEducation(prev => ({ ...prev, startDate: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-3">
                        <input
                            type="month"
                            className="form-control"
                            placeholder="End Date"
                            value={newEducation.endDate}
                            onChange={(e) => setNewEducation(prev => ({ ...prev, endDate: e.target.value }))}
                            disabled={newEducation.isCurrent}
                        />
                    </div>
                    <div className="col-12">
                        <div className="form-check mb-2">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="isCurrent"
                                checked={newEducation.isCurrent}
                                onChange={(e) => setNewEducation(prev => ({ ...prev, isCurrent: e.target.checked, endDate: e.target.checked ? '' : prev.endDate }))}
                            />
                            <label className="form-check-label" htmlFor="isCurrent">
                                Currently attending
                            </label>
                        </div>
                    </div>
                    <div className="col-12">
                        <textarea
                            className="form-control"
                            rows={2}
                            placeholder="Description (optional)"
                            value={newEducation.description}
                            onChange={(e) => setNewEducation(prev => ({ ...prev, description: e.target.value }))}
                        />
                    </div>
                    <div className="col-12">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={addEducation}
                            disabled={adding || !newEducation.school.trim()}
                        >
                            {adding ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Adding...
                                </>
                            ) : (
                                <>
                                    <i className="la la-plus me-2"></i>
                                    Add Education
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Education List */}
            {education.length > 0 ? (
                <div className="resume-outer theme-blue">
                    <div className="upper-title">
                        <h4 className="dark:text-white">Education ({education.length})</h4>
                    </div>

                    {education.map((edu) => (
                        <div key={edu.id} className="resume-block">
                            <div className="inner">
                                <span className="name bg-primary text-white">
                                    {edu.school.charAt(0).toUpperCase()}
                                </span>
                                <div className="title-box">
                                    <div className="info-box">
                                        <h3 className="dark:text-white">{edu.school}</h3>
                                        {edu.degree && (
                                            <span className="text-muted">
                                                {edu.degree}{edu.field && ` in ${edu.field}`}
                                            </span>
                                        )}
                                    </div>
                                    <div className="edit-box">
                                        <span className="year">
                                            {edu.startDate ? formatDate(edu.startDate) : 'N/A'} - {edu.isCurrent ? 'Present' : (edu.endDate ? formatDate(edu.endDate) : 'N/A')}
                                        </span>
                                        <div className="edit-btns">
                                            <button onClick={() => setEditing(edu.id)}>
                                                <span className="la la-pencil"></span>
                                            </button>
                                            <button onClick={() => deleteEducation(edu.id)}>
                                                <span className="la la-trash"></span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                {edu.description && (
                                    <div className="text">
                                        {edu.description}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-5">
                    <i className="la la-graduation-cap fs-1 text-muted mb-3 d-block"></i>
                    <h6 className="text-muted">No education records added yet</h6>
                    <p className="text-muted small">
                        Add your educational background to enhance your profile
                    </p>
                </div>
            )}
        </div>
    );
};

export default Education;
