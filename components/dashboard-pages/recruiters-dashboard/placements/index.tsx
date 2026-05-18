"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import Link from "next/link";

interface Placement {
    id: string;
    candidateName: string;
    candidateTitle: string;
    companyName: string;
    position: string;
    startDate: string;
    annualCompensation: number;
    feeAmount: number;
    feePercentage: number;
    status: 'active' | 'guarantee' | 'invoiced' | 'paid' | 'replaced';
    guaranteeExpiresAt: string;
    placedAt: string;
    invoiceStatus: 'pending' | 'sent' | 'paid' | 'overdue';
    daysActive: number;
    msaType: string;
    notes?: string;
}

const PlacementsPage = () => {
    const { data: session } = useSession();
    const [placements, setPlacements] = useState<Placement[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [sortBy, setSortBy] = useState<'date' | 'compensation' | 'fee'>('date');

    useEffect(() => {
        if (session?.user?.id) {
            fetchPlacements();
        }
    }, [session?.user?.id]);

    const fetchPlacements = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/placements', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setPlacements(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching placements:', error);
            // No placements yet - show empty state
            setPlacements([]);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateInvoice = async (placementId: string) => {
        try {
            const response = await fetch('/api/recruiters/placements/invoice', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ placementId })
            });

            if (response.ok) {
                const result = await response.json();
                alert(`Invoice ${result.invoice.invoiceNumber} generated successfully!`);
                fetchPlacements(); // Refresh the list
            } else {
                const error = await response.json();
                alert('Error generating invoice: ' + error.error);
            }
        } catch (error) {
            console.error('Error generating invoice:', error);
            alert('Error generating invoice');
        }
    };

    const handleMarkAsPaid = async (placementId: string) => {
        try {
            const response = await fetch(`/api/recruiters/placements/${placementId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ action: 'mark_paid' })
            });

            if (response.ok) {
                alert('Placement marked as paid successfully!');
                fetchPlacements(); // Refresh the list
            } else {
                const error = await response.json();
                alert('Error marking as paid: ' + error.error);
            }
        } catch (error) {
            console.error('Error marking as paid:', error);
            alert('Error marking as paid');
        }
    };

    const handleAddNotes = async (placementId: string) => {
        const notes = prompt('Enter notes for this placement:');
        if (!notes) return;

        try {
            const response = await fetch(`/api/recruiters/placements/${placementId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ action: 'add_notes', notes })
            });

            if (response.ok) {
                alert('Notes added successfully!');
                fetchPlacements(); // Refresh the list
            } else {
                const error = await response.json();
                alert('Error adding notes: ' + error.error);
            }
        } catch (error) {
            console.error('Error adding notes:', error);
            alert('Error adding notes');
        }
    };

    const handleViewDetails = async (placementId: string) => {
        try {
            const response = await fetch(`/api/recruiters/placements/${placementId}`);
            if (response.ok) {
                const result = await response.json();
                const details = result.data;

                // Create a detailed view
                const detailsText = `
Placement Details:
- Annual Compensation: $${details.annualCompensation.toLocaleString()}
- Fee Amount: $${details.feeAmount.toLocaleString()} (${details.feePercentage.toFixed(1)}%)
- Status: ${details.status}
- Days Active: ${details.daysActive}
- Guarantee Days Left: ${details.guaranteeDaysLeft}
- Start Date: ${new Date(details.startDate).toLocaleDateString()}
- Invoice ID: ${details.invoiceId || 'Not generated'}
- Notes: ${details.msaSnapshot?.notes || 'No notes'}
                `;

                alert(detailsText);
            } else {
                const error = await response.json();
                alert('Error fetching details: ' + error.error);
            }
        } catch (error) {
            console.error('Error fetching details:', error);
            alert('Error fetching details');
        }
    };

    const handleDownloadReport = (placementId: string) => {
        // For now, we'll create a simple CSV download
        const placement = placements.find(p => p.id === placementId);
        if (!placement) return;

        const csvContent = `
Placement Report
Placement ID,${placement.id}
Candidate,${placement.candidateName}
Position,${placement.position}
Company,${placement.companyName}
Start Date,${placement.startDate}
Annual Compensation,$${placement.annualCompensation.toLocaleString()}
Fee Amount,$${placement.feeAmount.toLocaleString()}
Fee Percentage,${placement.feePercentage}%
Status,${placement.status}
Days Active,${placement.daysActive}
Invoice Status,${placement.invoiceStatus}
        `.trim();

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `placement-report-${placement.id}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    };

    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case 'active': return 'bg-success text-white';
            case 'guarantee': return 'bg-warning text-dark';
            case 'invoiced': return 'bg-info text-white';
            case 'paid': return 'bg-primary text-white';
            case 'replaced': return 'bg-danger text-white';
            default: return 'bg-secondary text-white';
        }
    };

    const getInvoiceStatusBadgeClass = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-warning text-dark';
            case 'sent': return 'bg-info text-white';
            case 'paid': return 'bg-success text-white';
            case 'overdue': return 'bg-danger text-white';
            default: return 'bg-secondary text-white';
        }
    };

    const getGuaranteeStatus = (expiresAt: string, status: string) => {
        if (status === 'replaced') return { text: 'Replaced', class: 'text-danger' };

        const now = new Date();
        const expires = new Date(expiresAt);
        const daysLeft = Math.ceil((expires.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (daysLeft < 0) return { text: 'Guarantee Expired', class: 'text-muted' };
        if (daysLeft < 30) return { text: `${daysLeft} days left`, class: 'text-warning' };
        return { text: `${daysLeft} days left`, class: 'text-success' };
    };

    const filteredPlacements = placements.filter(placement => {
        if (statusFilter === 'all') return true;
        return placement.status === statusFilter;
    });

    const sortedPlacements = [...filteredPlacements].sort((a, b) => {
        switch (sortBy) {
            case 'date':
                return new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime();
            case 'compensation':
                return b.annualCompensation - a.annualCompensation;
            case 'fee':
                return b.feeAmount - a.feeAmount;
            default:
                return 0;
        }
    });

    const totalRevenue = placements.reduce((sum, p) => sum + (p.invoiceStatus === 'paid' ? p.feeAmount : 0), 0);
    const pendingRevenue = placements.reduce((sum, p) => sum + (p.invoiceStatus !== 'paid' ? p.feeAmount : 0), 0);
    const activePlacements = placements.filter(p => p.status === 'active').length;
    const guaranteePeriod = placements.filter(p => p.status === 'guarantee').length;

    if (loading) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Placements" />
                        <MenuToggler />
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-3 text-muted">Loading placements...</p>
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
                    <BreadCrumb title="Placement Tracking" />
                    <MenuToggler />

                    {/* Revenue Stats */}
                    <div className="row mb-4">
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-green dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-dollar-sign"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">${totalRevenue.toLocaleString()}</h4>
                                        <p className="dark:text-white">Revenue Earned</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-yellow dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-clock"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">${pendingRevenue.toLocaleString()}</h4>
                                        <p className="dark:text-white">Pending Revenue</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-blue dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-trophy"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{activePlacements}</h4>
                                        <p className="dark:text-white">Active Placements</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
                            <div className="ui-block">
                                <div className="ui-item ui-purple dark:bg-gray-800 dark:text-white">
                                    <div className="left">
                                        <i className="icon la la-shield"></i>
                                    </div>
                                    <div className="right">
                                        <h4 className="dark:text-white">{guaranteePeriod}</h4>
                                        <p className="dark:text-white">In Guarantee</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h4 className="dark:text-white">Your Placements</h4>
                                        <div className="d-flex gap-3">
                                            <button
                                                className="btn btn-success btn-sm"
                                                onClick={() => window.location.href = '/recruiters-dashboard/placements/create'}
                                            >
                                                <i className="la la-plus me-1"></i>
                                                Record Placement
                                            </button>
                                            <button
                                                className="btn btn-outline-primary btn-sm"
                                                onClick={() => handleGenerateInvoice('')}
                                            >
                                                <i className="la la-file-invoice me-1"></i>
                                                Generate Invoice
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="widget-content">
                                    {/* Filters and Sorting */}
                                    <div className="row mb-4">
                                        <div className="col-md-6">
                                            <div className="btn-group" role="group">
                                                <button
                                                    type="button"
                                                    className={`btn ${statusFilter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setStatusFilter('all')}
                                                >
                                                    All ({placements.length})
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`btn ${statusFilter === 'active' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setStatusFilter('active')}
                                                >
                                                    Active ({activePlacements})
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`btn ${statusFilter === 'guarantee' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setStatusFilter('guarantee')}
                                                >
                                                    Guarantee ({guaranteePeriod})
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`btn ${statusFilter === 'paid' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setStatusFilter('paid')}
                                                >
                                                    Paid ({placements.filter(p => p.invoiceStatus === 'paid').length})
                                                </button>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <select
                                                className="form-select"
                                                value={sortBy}
                                                onChange={(e) => setSortBy(e.target.value as 'date' | 'compensation' | 'fee')}
                                            >
                                                <option value="date">Sort by Date</option>
                                                <option value="compensation">Sort by Compensation</option>
                                                <option value="fee">Sort by Fee Amount</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Placements List */}
                                    {sortedPlacements.length === 0 ? (
                                        <div className="text-center py-5">
                                            <i className="la la-trophy text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                                            <h5 className="text-muted dark:text-gray-400">No placements found</h5>
                                            <p className="text-muted dark:text-gray-400 mb-4">
                                                Start recording your successful placements to track revenue and performance.
                                            </p>
                                            <button className="btn btn-primary">
                                                <i className="la la-plus me-2"></i>
                                                Record First Placement
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="placements-list">
                                            {sortedPlacements.map((placement) => {
                                                const guaranteeStatus = getGuaranteeStatus(placement.guaranteeExpiresAt, placement.status);
                                                return (
                                                    <div key={placement.id} className="card mb-3 dark:bg-gray-700">
                                                        <div className="card-body">
                                                            <div className="d-flex justify-content-between align-items-start">
                                                                <div className="flex-grow-1">
                                                                    <div className="d-flex align-items-center mb-2">
                                                                        <h6 className="mb-0 me-3 dark:text-white">{placement.candidateName}</h6>
                                                                        <span className={`badge ${getStatusBadgeClass(placement.status)} me-2`}>
                                                                            {placement.status.charAt(0).toUpperCase() + placement.status.slice(1)}
                                                                        </span>
                                                                        <span className={`badge ${getInvoiceStatusBadgeClass(placement.invoiceStatus)} me-2`}>
                                                                            {placement.invoiceStatus.charAt(0).toUpperCase() + placement.invoiceStatus.slice(1)}
                                                                        </span>
                                                                        <small className="text-muted dark:text-gray-400">
                                                                            Placed {placement.daysActive} days ago
                                                                        </small>
                                                                    </div>

                                                                    <p className="text-muted dark:text-gray-400 mb-2">
                                                                        <strong>{placement.position}</strong> at <strong>{placement.companyName}</strong>
                                                                    </p>

                                                                    <div className="row">
                                                                        <div className="col-md-6">
                                                                            <div className="small text-muted dark:text-gray-400">
                                                                                <div className="mb-1">
                                                                                    <i className="la la-calendar me-1"></i>
                                                                                    Start Date: {new Date(placement.startDate).toLocaleDateString()}
                                                                                </div>
                                                                                <div className="mb-1">
                                                                                    <i className="la la-dollar-sign me-1"></i>
                                                                                    Compensation: ${placement.annualCompensation.toLocaleString()}/year
                                                                                </div>
                                                                                <div className="mb-1">
                                                                                    <i className="la la-percentage me-1"></i>
                                                                                    Fee: ${placement.feeAmount.toLocaleString()} ({placement.feePercentage}%)
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="col-md-6">
                                                                            <div className="small text-muted dark:text-gray-400">
                                                                                <div className="mb-1">
                                                                                    <i className="la la-file-contract me-1"></i>
                                                                                    MSA: {placement.msaType}
                                                                                </div>
                                                                                <div className="mb-1">
                                                                                    <i className="la la-shield me-1"></i>
                                                                                    <span className={guaranteeStatus.class}>
                                                                                        Guarantee: {guaranteeStatus.text}
                                                                                    </span>
                                                                                </div>
                                                                                <div className="mb-1">
                                                                                    <i className="la la-trophy me-1"></i>
                                                                                    Placed: {new Date(placement.placedAt).toLocaleDateString()}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {placement.notes && (
                                                                        <div className="mt-2 p-2 bg-light dark:bg-gray-600 rounded">
                                                                            <small className="text-muted dark:text-gray-300">
                                                                                <i className="la la-sticky-note me-1"></i>
                                                                                {placement.notes}
                                                                            </small>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="placement-actions">
                                                                    <div className="dropdown">
                                                                        <button
                                                                            className="btn btn-outline-secondary btn-sm dropdown-toggle"
                                                                            type="button"
                                                                            data-bs-toggle="dropdown"
                                                                        >
                                                                            Actions
                                                                        </button>
                                                                        <ul className="dropdown-menu">
                                                                            {placement.invoiceStatus === 'pending' && (
                                                                                <>
                                                                                    <li>
                                                                                        <button
                                                                                            className="dropdown-item"
                                                                                            onClick={() => handleGenerateInvoice(placement.id)}
                                                                                        >
                                                                                            <i className="la la-file-invoice me-2"></i>Generate Invoice
                                                                                        </button>
                                                                                    </li>
                                                                                    <li><hr className="dropdown-divider" /></li>
                                                                                </>
                                                                            )}
                                                                            {placement.invoiceStatus === 'sent' && (
                                                                                <>
                                                                                    <li>
                                                                                        <button
                                                                                            className="dropdown-item"
                                                                                            onClick={() => handleGenerateInvoice(placement.id)}
                                                                                        >
                                                                                            <i className="la la-paper-plane me-2"></i>Resend Invoice
                                                                                        </button>
                                                                                    </li>
                                                                                    <li>
                                                                                        <button
                                                                                            className="dropdown-item"
                                                                                            onClick={() => handleMarkAsPaid(placement.id)}
                                                                                        >
                                                                                            <i className="la la-check me-2"></i>Mark as Paid
                                                                                        </button>
                                                                                    </li>
                                                                                    <li><hr className="dropdown-divider" /></li>
                                                                                </>
                                                                            )}
                                                                            <li>
                                                                                <button
                                                                                    className="dropdown-item"
                                                                                    onClick={() => handleViewDetails(placement.id)}
                                                                                >
                                                                                    <i className="la la-eye me-2"></i>View Details
                                                                                </button>
                                                                            </li>
                                                                            <li>
                                                                                <button
                                                                                    className="dropdown-item"
                                                                                    onClick={() => handleAddNotes(placement.id)}
                                                                                >
                                                                                    <i className="la la-comment me-2"></i>Add Notes
                                                                                </button>
                                                                            </li>
                                                                            <li>
                                                                                <button
                                                                                    className="dropdown-item"
                                                                                    onClick={() => handleDownloadReport(placement.id)}
                                                                                >
                                                                                    <i className="la la-download me-2"></i>Download Report
                                                                                </button>
                                                                            </li>
                                                                            {placement.status === 'guarantee' && (
                                                                                <>
                                                                                    <li><hr className="dropdown-divider" /></li>
                                                                                    <li>
                                                                                        <button
                                                                                            className="dropdown-item text-warning"
                                                                                            onClick={() => alert('Please contact support to report a guarantee issue.')}
                                                                                        >
                                                                                            <i className="la la-exclamation-triangle me-2"></i>Report Issue
                                                                                        </button>
                                                                                    </li>
                                                                                </>
                                                                            )}
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Revenue Summary */}
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <h4 className="dark:text-white">Revenue Summary</h4>
                                </div>
                                <div className="widget-content">
                                    <div className="row text-center">
                                        <div className="col-md-3">
                                            <div className="stat-item">
                                                <h3 className="text-success">${totalRevenue.toLocaleString()}</h3>
                                                <p className="text-muted dark:text-gray-400">Total Revenue</p>
                                            </div>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="stat-item">
                                                <h3 className="text-info">${pendingRevenue.toLocaleString()}</h3>
                                                <p className="text-muted dark:text-gray-400">Pending Collection</p>
                                            </div>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="stat-item">
                                                <h3 className="text-primary">
                                                    {placements.length > 0 ? Math.round(totalRevenue / placements.length) : 0}
                                                </h3>
                                                <p className="text-muted dark:text-gray-400">Avg Fee per Placement</p>
                                            </div>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="stat-item">
                                                <h3 className="text-warning">{placements.length}</h3>
                                                <p className="text-muted dark:text-gray-400">Total Placements</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default PlacementsPage;
