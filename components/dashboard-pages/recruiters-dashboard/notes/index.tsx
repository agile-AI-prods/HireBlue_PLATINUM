"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";

interface Note {
    id: string;
    placementId: string;
    candidateId: string;
    employerId: string;
    jobId?: string;
    content: string;
    createdAt: string;
    updatedAt: string;
    placementAmount: number;
    placementStartDate?: string;
    placementStatus: string;
}

const NotesPage = () => {
    const { data: session } = useSession();
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (session?.user?.id) {
            fetchNotes();
        }
    }, [session?.user?.id]);

    const fetchNotes = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/notes', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setNotes(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching notes:', error);
            setNotes([]);
        } finally {
            setLoading(false);
        }
    };

    const handleEditNote = async (noteId: string) => {
        const note = notes.find(n => n.id === noteId);
        if (!note) return;

        const newContent = prompt('Edit note:', note.content);
        if (!newContent || newContent === note.content) return;

        try {
            const response = await fetch(`/api/recruiters/placements/${note.placementId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ action: 'add_notes', notes: newContent })
            });

            if (response.ok) {
                alert('Note updated successfully!');
                fetchNotes(); // Refresh the list
            } else {
                const error = await response.json();
                alert('Error updating note: ' + error.error);
            }
        } catch (error) {
            console.error('Error updating note:', error);
            alert('Error updating note');
        }
    };

    const handleDeleteNote = async (noteId: string) => {
        const note = notes.find(n => n.id === noteId);
        if (!note) return;

        if (!confirm('Are you sure you want to delete this note?')) return;

        try {
            const response = await fetch(`/api/recruiters/placements/${note.placementId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ action: 'add_notes', notes: '' })
            });

            if (response.ok) {
                alert('Note deleted successfully!');
                fetchNotes(); // Refresh the list
            } else {
                const error = await response.json();
                alert('Error deleting note: ' + error.error);
            }
        } catch (error) {
            console.error('Error deleting note:', error);
            alert('Error deleting note');
        }
    };

    const filteredNotes = notes.filter(note =>
        note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.placementId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case 'active': return 'bg-success text-white';
            case 'guarantee': return 'bg-warning text-dark';
            case 'hired': return 'bg-primary text-white';
            case 'replaced': return 'bg-secondary text-white';
            default: return 'bg-secondary text-white';
        }
    };

    if (loading) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Notes" />
                        <MenuToggler />
                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-content text-center py-5">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading notes...</span>
                                        </div>
                                        <p className="mt-3 text-muted">Loading your notes...</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
            <DashboardRecruiterSidebar />
            <section className="user-dashboard">
                <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                    <BreadCrumb title="Notes" />
                    <MenuToggler />

                    {/* Notes List */}
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h4 className="dark:text-white">Placement Notes ({notes.length})</h4>
                                        <div className="search-box">
                                            <input
                                                type="text"
                                                className="form-control dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                placeholder="Search notes..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="widget-content">
                                    {filteredNotes.length === 0 ? (
                                        <div className="text-center py-5">
                                            <i className="la la-sticky-note display-4 text-muted mb-3"></i>
                                            <h5 className="text-muted">
                                                {searchTerm ? 'No notes found matching your search' : 'No notes found'}
                                            </h5>
                                            <p className="text-muted">
                                                {searchTerm
                                                    ? `Try searching for different terms.`
                                                    : "Add notes to your placements to keep track of important information."
                                                }
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="row">
                                            {filteredNotes.map((note) => (
                                                <div key={note.id} className="col-lg-6 col-md-12 mb-4">
                                                    <div className="note-card ls-widget dark:bg-gray-700 dark:border-gray-600 border">
                                                        <div className="widget-content p-4">
                                                            {/* Note Header */}
                                                            <div className="d-flex justify-content-between align-items-start mb-3">
                                                                <div>
                                                                    <h6 className="mb-1 dark:text-white">
                                                                        Placement: {note.placementId.slice(-8)}
                                                                    </h6>
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <span className={`badge ${getStatusBadgeClass(note.placementStatus)} badge-sm`}>
                                                                            {note.placementStatus}
                                                                        </span>
                                                                        <small className="text-muted">
                                                                            {formatCurrency(note.placementAmount)}
                                                                        </small>
                                                                    </div>
                                                                </div>
                                                                <div className="dropdown">
                                                                    <button
                                                                        className="btn btn-sm btn-outline-secondary dropdown-toggle"
                                                                        type="button"
                                                                        data-bs-toggle="dropdown"
                                                                    >
                                                                        <i className="la la-ellipsis-v"></i>
                                                                    </button>
                                                                    <ul className="dropdown-menu">
                                                                        <li>
                                                                            <button
                                                                                className="dropdown-item"
                                                                                onClick={() => handleEditNote(note.id)}
                                                                            >
                                                                                <i className="la la-edit me-2"></i>Edit Note
                                                                            </button>
                                                                        </li>
                                                                        <li>
                                                                            <button
                                                                                className="dropdown-item text-danger"
                                                                                onClick={() => handleDeleteNote(note.id)}
                                                                            >
                                                                                <i className="la la-trash me-2"></i>Delete Note
                                                                            </button>
                                                                        </li>
                                                                    </ul>
                                                                </div>
                                                            </div>

                                                            {/* Note Content */}
                                                            <div className="note-content mb-3">
                                                                <p className="mb-0 dark:text-gray-100" style={{
                                                                    whiteSpace: 'pre-wrap',
                                                                    wordBreak: 'break-word',
                                                                    lineHeight: '1.5'
                                                                }}>
                                                                    {note.content}
                                                                </p>
                                                            </div>

                                                            {/* Note Footer */}
                                                            <div className="note-footer">
                                                                <div className="d-flex justify-content-between align-items-center">
                                                                    <small className="text-muted">
                                                                        {note.placementStartDate && (
                                                                            <>Start: {formatDate(note.placementStartDate)}</>
                                                                        )}
                                                                    </small>
                                                                    <small className="text-muted">
                                                                        Updated: {formatDate(note.updatedAt)}
                                                                    </small>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default NotesPage;
