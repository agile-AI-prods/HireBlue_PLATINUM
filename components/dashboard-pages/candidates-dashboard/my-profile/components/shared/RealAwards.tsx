"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Award {
    id: string;
    title: string;
    issuer?: string;
    dateReceived?: string;
    description?: string;
}

const RealAwards = () => {
    const { data: session } = useSession();
    const [awards, setAwards] = useState<Award[]>([]);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [editing, setEditing] = useState<string | null>(null);
    const [newAward, setNewAward] = useState({
        title: '',
        issuer: '',
        dateReceived: '',
        description: ''
    });

    useEffect(() => {
        if (session?.user?.id) {
            fetchAwards();
        }
    }, [session?.user?.id]);

    const fetchAwards = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/awards', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setAwards(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching awards:', error);
        } finally {
            setLoading(false);
        }
    };

    const addAward = async () => {
        if (!newAward.title.trim()) return;

        setAdding(true);
        try {
            const response = await fetch('/api/awards', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    ...newAward,
                    dateReceived: newAward.dateReceived || null
                })
            });

            if (response.ok) {
                setNewAward({ title: '', issuer: '', dateReceived: '', description: '' });
                await fetchAwards();
            }
        } catch (error) {
            console.error('Error adding award:', error);
        } finally {
            setAdding(false);
        }
    };

    const updateAward = async (awardId: string, updates: Partial<Award>) => {
        try {
            const response = await fetch(`/api/awards/${awardId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(updates)
            });

            if (response.ok) {
                setEditing(null);
                await fetchAwards();
            }
        } catch (error) {
            console.error('Error updating award:', error);
        }
    };

    const deleteAward = async (awardId: string) => {
        if (!confirm('Are you sure you want to delete this award?')) return;

        try {
            const response = await fetch(`/api/awards/${awardId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (response.ok) {
                await fetchAwards();
            }
        } catch (error) {
            console.error('Error deleting award:', error);
        }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long'
        });
    };

    const getInitials = (title: string) => {
        return title.split(' ').map(word => word.charAt(0)).join('').toUpperCase().slice(0, 2);
    };

    if (loading) {
        return (
            <div className="text-center py-3">
                <div className="spinner-border spinner-border-sm" role="status">
                    <span className="visually-hidden">Loading awards...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="awards-manager">
            {/* Add New Award Form */}
            <div className="add-award-form mb-4 p-3 border rounded dark:border-gray-600">
                <h6 className="mb-3 dark:text-white">
                    <i className="la la-plus-circle me-2"></i>Add New Award
                </h6>
                <div className="row g-2">
                    <div className="col-md-6">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Award title *"
                            value={newAward.title}
                            onChange={(e) => setNewAward(prev => ({ ...prev, title: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-6">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Issuing organization"
                            value={newAward.issuer}
                            onChange={(e) => setNewAward(prev => ({ ...prev, issuer: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-6">
                        <input
                            type="month"
                            className="form-control"
                            value={newAward.dateReceived}
                            onChange={(e) => setNewAward(prev => ({ ...prev, dateReceived: e.target.value }))}
                        />
                    </div>
                    <div className="col-md-6">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={addAward}
                            disabled={adding || !newAward.title.trim()}
                        >
                            {adding ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Adding...
                                </>
                            ) : (
                                <>
                                    <i className="la la-plus me-2"></i>
                                    Add Award
                                </>
                            )}
                        </button>
                    </div>
                    <div className="col-12">
                        <textarea
                            className="form-control"
                            rows={2}
                            placeholder="Description (optional)"
                            value={newAward.description}
                            onChange={(e) => setNewAward(prev => ({ ...prev, description: e.target.value }))}
                        />
                    </div>
                </div>
            </div>

            {/* Awards List */}
            {awards.length > 0 ? (
                <div className="resume-outer theme-yellow">
                    <div className="upper-title">
                        <h4 className="dark:text-white">Awards & Achievements ({awards.length})</h4>
                    </div>

                    {awards.map((award) => (
                        <div key={award.id} className="resume-block">
                            <div className="inner">
                                <span className="name bg-warning text-dark">{getInitials(award.title)}</span>
                                <div className="title-box">
                                    <div className="info-box">
                                        {editing === award.id ? (
                                            <div>
                                                <input
                                                    type="text"
                                                    className="form-control mb-2"
                                                    value={award.title}
                                                    onChange={(e) => setAwards(prev =>
                                                        prev.map(a => a.id === award.id ? { ...a, title: e.target.value } : a)
                                                    )}
                                                />
                                                <input
                                                    type="text"
                                                    className="form-control mb-2"
                                                    value={award.issuer || ''}
                                                    placeholder="Issuing organization"
                                                    onChange={(e) => setAwards(prev =>
                                                        prev.map(a => a.id === award.id ? { ...a, issuer: e.target.value } : a)
                                                    )}
                                                />
                                            </div>
                                        ) : (
                                            <>
                                                <h3 className="dark:text-white">{award.title}</h3>
                                                {award.issuer && <span className="text-muted">{award.issuer}</span>}
                                            </>
                                        )}
                                    </div>
                                    <div className="edit-box">
                                        {editing === award.id ? (
                                            <div className="d-flex gap-2">
                                                <input
                                                    type="month"
                                                    className="form-control"
                                                    style={{ width: '150px' }}
                                                    value={award.dateReceived ? new Date(award.dateReceived).toISOString().slice(0, 7) : ''}
                                                    onChange={(e) => setAwards(prev =>
                                                        prev.map(a => a.id === award.id ? { ...a, dateReceived: e.target.value } : a)
                                                    )}
                                                />
                                                <button
                                                    className="btn btn-sm btn-success"
                                                    onClick={() => updateAward(award.id, awards.find(a => a.id === award.id)!)}
                                                >
                                                    <span className="la la-check"></span>
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-secondary"
                                                    onClick={() => {
                                                        setEditing(null);
                                                        fetchAwards(); // Reset changes
                                                    }}
                                                >
                                                    <span className="la la-times"></span>
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <span className="year">{formatDate(award.dateReceived || '')}</span>
                                                <div className="edit-btns">
                                                    <button onClick={() => setEditing(award.id)}>
                                                        <span className="la la-pencil"></span>
                                                    </button>
                                                    <button onClick={() => deleteAward(award.id)}>
                                                        <span className="la la-trash"></span>
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                                {editing === award.id ? (
                                    <textarea
                                        className="form-control mt-2"
                                        rows={3}
                                        value={award.description || ''}
                                        placeholder="Award description..."
                                        onChange={(e) => setAwards(prev =>
                                            prev.map(a => a.id === award.id ? { ...a, description: e.target.value } : a)
                                        )}
                                    />
                                ) : (
                                    award.description && (
                                        <div className="text">
                                            {award.description}
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-5">
                    <i className="la la-trophy fs-1 text-muted mb-3 d-block"></i>
                    <h6 className="text-muted">No awards added yet</h6>
                    <p className="text-muted small">
                        Add your awards, certifications, and achievements to stand out to employers
                    </p>
                </div>
            )}

            {/* Award Suggestions */}
            <div className="award-suggestions mt-4">
                <h6 className="mb-3 dark:text-white">Common Awards & Certifications</h6>
                <div className="row">
                    <div className="col-md-6">
                        <small className="text-muted d-block mb-2">Professional Certifications:</small>
                        <ul className="list-unstyled small text-muted">
                            <li>• Safety Certification (OSHA)</li>
                            <li>• Professional License Renewal</li>
                            <li>• Industry Specific Training</li>
                        </ul>
                    </div>
                    <div className="col-md-6">
                        <small className="text-muted d-block mb-2">Performance Awards:</small>
                        <ul className="list-unstyled small text-muted">
                            <li>• Employee of the Month/Year</li>
                            <li>• Perfect Attendance</li>
                            <li>• Customer Service Excellence</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RealAwards;
