"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface Notification {
    id: string;
    type: 'success' | 'info' | 'warning' | 'error';
    title: string;
    message: string;
    timestamp: string;
    isRead: boolean;
    actionUrl?: string;
    actionLabel?: string;
}

interface NotificationSystemProps {
    className?: string;
}

const NotificationSystem = ({ className = '' }: NotificationSystemProps) => {
    const { data: session } = useSession();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (session?.user?.id) {
            fetchNotifications();
            // Set up polling for new notifications every 30 seconds
            const interval = setInterval(fetchNotifications, 30000);
            return () => clearInterval(interval);
        }
    }, [session?.user?.id]);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/notifications', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setNotifications(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (notificationId: string) => {
        try {
            await fetch(`/api/notifications/${notificationId}/read`, {
                method: 'PATCH',
                credentials: 'include'
            });

            setNotifications(prev => prev.map(notif =>
                notif.id === notificationId ? { ...notif, isRead: true } : notif
            ));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await fetch('/api/notifications/mark-all-read', {
                method: 'PATCH',
                credentials: 'include'
            });

            setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })));
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'success': return { icon: 'la-check-circle', color: 'text-success' };
            case 'info': return { icon: 'la-info-circle', color: 'text-info' };
            case 'warning': return { icon: 'la-exclamation-triangle', color: 'text-warning' };
            case 'error': return { icon: 'la-times-circle', color: 'text-danger' };
            default: return { icon: 'la-bell', color: 'text-muted' };
        }
    };

    const formatTimestamp = (timestamp: string) => {
        const now = new Date();
        const notifTime = new Date(timestamp);
        const diffMs = now.getTime() - notifTime.getTime();
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return notifTime.toLocaleDateString();
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    if (!session?.user?.id) return null;

    return (
        <div className={`notification-system ${className}`}>
            <div className="position-relative">
                <button
                    className="btn btn-light position-relative p-2"
                    onClick={() => setShowDropdown(!showDropdown)}
                    style={{ border: 'none', background: 'transparent' }}
                >
                    <i className="la la-bell" style={{ fontSize: '1.2rem' }}></i>
                    {unreadCount > 0 && (
                        <span
                            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                            style={{ fontSize: '0.7rem' }}
                        >
                            {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                    )}
                </button>

                {showDropdown && (
                    <div
                        className="dropdown-menu show position-absolute"
                        style={{
                            top: '100%',
                            right: '0',
                            left: 'auto',
                            width: '350px',
                            maxHeight: '400px',
                            overflowY: 'auto',
                            zIndex: 1050
                        }}
                    >
                        <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
                            <h6 className="mb-0">Notifications</h6>
                            {unreadCount > 0 && (
                                <button
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={markAllAsRead}
                                >
                                    Mark all read
                                </button>
                            )}
                        </div>

                        {loading ? (
                            <div className="text-center py-3">
                                <div className="spinner-border spinner-border-sm" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="text-center py-4 text-muted">
                                <i className="la la-bell-slash mb-2" style={{ fontSize: '2rem' }}></i>
                                <p className="mb-0">No notifications</p>
                            </div>
                        ) : (
                            <div className="notifications-list">
                                {notifications.slice(0, 10).map((notification) => {
                                    const typeInfo = getTypeIcon(notification.type);
                                    return (
                                        <div
                                            key={notification.id}
                                            className={`dropdown-item p-3 border-bottom ${!notification.isRead ? 'bg-light' : ''}`}
                                            style={{ cursor: 'pointer', whiteSpace: 'normal' }}
                                            onClick={() => {
                                                if (!notification.isRead) {
                                                    markAsRead(notification.id);
                                                }
                                                if (notification.actionUrl) {
                                                    window.location.href = notification.actionUrl;
                                                }
                                                setShowDropdown(false);
                                            }}
                                        >
                                            <div className="d-flex align-items-start">
                                                <i
                                                    className={`la ${typeInfo.icon} ${typeInfo.color} me-2 mt-1`}
                                                    style={{ fontSize: '1.1rem' }}
                                                ></i>
                                                <div className="flex-grow-1">
                                                    <div className="d-flex justify-content-between align-items-start">
                                                        <h6 className={`mb-1 ${!notification.isRead ? 'fw-bold' : ''}`} style={{ fontSize: '0.9rem' }}>
                                                            {notification.title}
                                                        </h6>
                                                        <small className="text-muted">
                                                            {formatTimestamp(notification.timestamp)}
                                                        </small>
                                                    </div>
                                                    <p className="mb-0 text-muted" style={{ fontSize: '0.8rem' }}>
                                                        {notification.message}
                                                    </p>
                                                    {notification.actionLabel && (
                                                        <small className="text-primary fw-bold">
                                                            {notification.actionLabel} →
                                                        </small>
                                                    )}
                                                </div>
                                                {!notification.isRead && (
                                                    <div
                                                        className="bg-primary rounded-circle ms-2"
                                                        style={{ width: '8px', height: '8px', marginTop: '6px' }}
                                                    ></div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}

                                {notifications.length > 10 && (
                                    <div className="text-center py-2">
                                        <a href="/dashboard/notifications" className="btn btn-sm btn-outline-primary">
                                            View all notifications
                                        </a>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Click outside to close */}
            {showDropdown && (
                <div
                    className="position-fixed top-0 start-0 w-100 h-100"
                    style={{ zIndex: 1040 }}
                    onClick={() => setShowDropdown(false)}
                ></div>
            )}
        </div>
    );
};

export default NotificationSystem;
