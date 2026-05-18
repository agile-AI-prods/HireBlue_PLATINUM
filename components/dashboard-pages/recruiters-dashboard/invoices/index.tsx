"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";

interface Invoice {
    id: string;
    placementId: string;
    amount: number;
    currency: string;
    status: 'pending' | 'sent' | 'paid' | 'overdue';
    createdAt: string;
    dueDate: string;
    paidAt?: string;
    candidateId: string;
    employerId: string;
    jobId?: string;
    startDate?: string;
    annualCompensation: number;
    feePercentage: number;
    notes?: string;
}

interface InvoiceSummary {
    totalInvoices: number;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
    overdueInvoices: number;
}

const InvoicesPage = () => {
    const { data: session } = useSession();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [summary, setSummary] = useState<InvoiceSummary>({
        totalInvoices: 0,
        totalAmount: 0,
        paidAmount: 0,
        pendingAmount: 0,
        overdueInvoices: 0
    });
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        if (session?.user?.id) {
            fetchInvoices();
        }
    }, [session?.user?.id]);

    const fetchInvoices = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/invoices', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setInvoices(result.data || []);
                setSummary(result.summary || {});
            }
        } catch (error) {
            console.error('Error fetching invoices:', error);
            setInvoices([]);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case 'paid': return 'bg-success text-white';
            case 'pending': return 'bg-warning text-dark';
            case 'sent': return 'bg-info text-white';
            case 'overdue': return 'bg-danger text-white';
            default: return 'bg-secondary text-white';
        }
    };

    const filteredInvoices = statusFilter === 'all'
        ? invoices
        : invoices.filter(invoice => invoice.status === statusFilter);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    const handleMarkAsPaid = async (invoiceId: string) => {
        const invoice = invoices.find(inv => inv.id === invoiceId);
        if (!invoice) return;

        try {
            const response = await fetch(`/api/recruiters/placements/${invoice.placementId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ action: 'mark_paid' })
            });

            if (response.ok) {
                alert('Invoice marked as paid successfully!');
                fetchInvoices(); // Refresh the list
            } else {
                const error = await response.json();
                alert('Error marking as paid: ' + error.error);
            }
        } catch (error) {
            console.error('Error marking as paid:', error);
            alert('Error marking as paid');
        }
    };

    const handleResendInvoice = async (invoiceId: string) => {
        const invoice = invoices.find(inv => inv.id === invoiceId);
        if (!invoice) return;

        try {
            const response = await fetch('/api/recruiters/placements/invoice', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ placementId: invoice.placementId })
            });

            if (response.ok) {
                const result = await response.json();
                alert(`Invoice ${result.invoice.invoiceNumber} resent successfully!`);
                fetchInvoices(); // Refresh the list
            } else {
                const error = await response.json();
                alert('Error resending invoice: ' + error.error);
            }
        } catch (error) {
            console.error('Error resending invoice:', error);
            alert('Error resending invoice');
        }
    };

    if (loading) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Invoices" />
                        <MenuToggler />
                        <div className="row">
                            <div className="col-lg-12">
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-content text-center py-5">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading invoices...</span>
                                        </div>
                                        <p className="mt-3 text-muted">Loading your invoices...</p>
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
                    <BreadCrumb title="Invoices" />
                    <MenuToggler />

                    {/* Summary Cards */}
                    <div className="row mb-4">
                        <div className="col-md-3">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-content text-center">
                                    <div className="count-box">
                                        <span className="count-text text-primary h3">{summary.totalInvoices}</span>
                                        <p className="text-muted dark:text-gray-400">Total Invoices</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-content text-center">
                                    <div className="count-box">
                                        <span className="count-text text-success h3">{formatCurrency(summary.paidAmount)}</span>
                                        <p className="text-muted dark:text-gray-400">Paid Amount</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-content text-center">
                                    <div className="count-box">
                                        <span className="count-text text-warning h3">{formatCurrency(summary.pendingAmount)}</span>
                                        <p className="text-muted dark:text-gray-400">Pending Amount</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-content text-center">
                                    <div className="count-box">
                                        <span className="count-text text-danger h3">{summary.overdueInvoices}</span>
                                        <p className="text-muted dark:text-gray-400">Overdue Invoices</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Invoices List */}
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-title">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h4 className="dark:text-white">Your Invoices</h4>
                                    </div>
                                </div>

                                <div className="widget-content">
                                    {/* Filters */}
                                    <div className="row mb-4">
                                        <div className="col-md-6">
                                            <div className="btn-group" role="group">
                                                <button
                                                    type="button"
                                                    className={`btn ${statusFilter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setStatusFilter('all')}
                                                >
                                                    All ({invoices.length})
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`btn ${statusFilter === 'pending' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setStatusFilter('pending')}
                                                >
                                                    Pending ({invoices.filter(i => i.status === 'pending').length})
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`btn ${statusFilter === 'paid' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setStatusFilter('paid')}
                                                >
                                                    Paid ({invoices.filter(i => i.status === 'paid').length})
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`btn ${statusFilter === 'overdue' ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setStatusFilter('overdue')}
                                                >
                                                    Overdue ({invoices.filter(i => i.status === 'overdue').length})
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Invoices Table */}
                                    {filteredInvoices.length === 0 ? (
                                        <div className="text-center py-5">
                                            <i className="la la-file-invoice-dollar display-4 text-muted mb-3"></i>
                                            <h5 className="text-muted">No invoices found</h5>
                                            <p className="text-muted">
                                                {statusFilter === 'all'
                                                    ? "You haven't generated any invoices yet."
                                                    : `No ${statusFilter} invoices found.`
                                                }
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-hover dark:border-gray-600">
                                                <thead className="dark:bg-gray-700">
                                                    <tr>
                                                        <th className="dark:text-gray-100">Invoice ID</th>
                                                        <th className="dark:text-gray-100">Amount</th>
                                                        <th className="dark:text-gray-100">Status</th>
                                                        <th className="dark:text-gray-100">Created</th>
                                                        <th className="dark:text-gray-100">Due Date</th>
                                                        <th className="dark:text-gray-100">Paid Date</th>
                                                        <th className="dark:text-gray-100">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredInvoices.map((invoice) => (
                                                        <tr key={invoice.id} className="dark:border-gray-600">
                                                            <td className="dark:text-gray-100">
                                                                <strong>{invoice.id}</strong>
                                                                <br />
                                                                <small className="text-muted">
                                                                    Placement: {invoice.placementId.slice(-8)}
                                                                </small>
                                                            </td>
                                                            <td className="dark:text-gray-100">
                                                                <strong>{formatCurrency(invoice.amount)}</strong>
                                                                <br />
                                                                <small className="text-muted">
                                                                    {invoice.feePercentage.toFixed(1)}% of {formatCurrency(invoice.annualCompensation)}
                                                                </small>
                                                            </td>
                                                            <td>
                                                                <span className={`badge ${getStatusBadgeClass(invoice.status)}`}>
                                                                    {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                                                                </span>
                                                            </td>
                                                            <td className="dark:text-gray-100">{formatDate(invoice.createdAt)}</td>
                                                            <td className="dark:text-gray-100">{formatDate(invoice.dueDate)}</td>
                                                            <td className="dark:text-gray-100">
                                                                {invoice.paidAt ? formatDate(invoice.paidAt) : '-'}
                                                            </td>
                                                            <td>
                                                                <div className="dropdown">
                                                                    <button
                                                                        className="btn btn-outline-primary btn-sm dropdown-toggle"
                                                                        type="button"
                                                                        data-bs-toggle="dropdown"
                                                                    >
                                                                        Actions
                                                                    </button>
                                                                    <ul className="dropdown-menu">
                                                                        {invoice.status !== 'paid' && (
                                                                            <>
                                                                                <li>
                                                                                    <button
                                                                                        className="dropdown-item"
                                                                                        onClick={() => handleMarkAsPaid(invoice.id)}
                                                                                    >
                                                                                        <i className="la la-check me-2"></i>Mark as Paid
                                                                                    </button>
                                                                                </li>
                                                                                <li>
                                                                                    <button
                                                                                        className="dropdown-item"
                                                                                        onClick={() => handleResendInvoice(invoice.id)}
                                                                                    >
                                                                                        <i className="la la-paper-plane me-2"></i>Resend Invoice
                                                                                    </button>
                                                                                </li>
                                                                                <li><hr className="dropdown-divider" /></li>
                                                                            </>
                                                                        )}
                                                                        <li>
                                                                            <button
                                                                                className="dropdown-item"
                                                                                onClick={() => alert(`Invoice Details:\n\nID: ${invoice.id}\nAmount: ${formatCurrency(invoice.amount)}\nStatus: ${invoice.status}\nCreated: ${formatDate(invoice.createdAt)}\nDue: ${formatDate(invoice.dueDate)}\nNotes: ${invoice.notes || 'No notes'}`)}
                                                                            >
                                                                                <i className="la la-eye me-2"></i>View Details
                                                                            </button>
                                                                        </li>
                                                                    </ul>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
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

export default InvoicesPage;
