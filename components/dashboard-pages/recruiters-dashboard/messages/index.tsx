"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import DashboardRecruiterSidebar from "../../../header/DashboardRecruiterSidebar";
import BreadCrumb from "../../BreadCrumb";
import MenuToggler from "../../MenuToggler";
import RealTimeChat from "../../../common/RealTimeChat";

interface Message {
    id: string;
    fromName: string;
    fromType: 'candidate' | 'employer' | 'system';
    subject: string;
    content: string;
    timestamp: string;
    isRead: boolean;
    isImportant: boolean;
    threadId: string;
    hasAttachment: boolean;
}

interface MessageThread {
    id: string;
    participants: string[];
    subject: string;
    lastMessage: string;
    lastMessageAt: string;
    unreadCount: number;
    isImportant: boolean;
}

const MessagesPage = () => {
    const { data: session } = useSession();
    const [messages, setMessages] = useState<Message[]>([]);
    const [threads, setThreads] = useState<MessageThread[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeView, setActiveView] = useState<'inbox' | 'sent' | 'archived'>('inbox');
    const [selectedThread, setSelectedThread] = useState<string | null>(null);
    const [newMessage, setNewMessage] = useState({
        to: '',
        subject: '',
        content: ''
    });
    const [showCompose, setShowCompose] = useState(false);

    useEffect(() => {
        if (session?.user?.id) {
            fetchMessages();
            fetchThreads();
        }
    }, [session?.user?.id]);

    const fetchMessages = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/recruiters/messages', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setMessages(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
            // Mock data for demonstration
            setMessages([
                {
                    id: '1',
                    fromName: 'John Smith',
                    fromType: 'candidate',
                    subject: 'Thank you for the introduction',
                    content: 'Hi, I wanted to thank you for introducing me to Elite Construction. The interview went really well and I\'m excited about the opportunity.',
                    timestamp: '2024-01-24T15:30:00Z',
                    isRead: false,
                    isImportant: false,
                    threadId: 'thread-1',
                    hasAttachment: false
                },
                {
                    id: '2',
                    fromName: 'Sarah Johnson (Elite Construction)',
                    fromType: 'employer',
                    subject: 'Interview feedback for John Smith',
                    content: 'Hi, we completed the interview with John Smith. He\'s a strong candidate and we\'d like to move forward with an offer. Can we schedule a call to discuss?',
                    timestamp: '2024-01-24T14:15:00Z',
                    isRead: false,
                    isImportant: true,
                    threadId: 'thread-2',
                    hasAttachment: false
                },
                {
                    id: '3',
                    fromName: 'HireBlue System',
                    fromType: 'system',
                    subject: 'New candidate registered in your territory',
                    content: 'A new licensed electrician has registered in your territory (California). Check out their profile to see if they\'re a good fit for your open positions.',
                    timestamp: '2024-01-24T10:00:00Z',
                    isRead: true,
                    isImportant: false,
                    threadId: 'thread-3',
                    hasAttachment: false
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const fetchThreads = async () => {
        try {
            const response = await fetch('/api/recruiters/message-threads', {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setThreads(result.data || []);
            }
        } catch (error) {
            console.error('Error fetching threads:', error);
            // No message threads yet - show empty state
            setThreads([]);
        }
    };

    const getFromTypeIcon = (type: string) => {
        switch (type) {
            case 'candidate': return { icon: 'la-user', color: 'text-blue-500' };
            case 'employer': return { icon: 'la-building', color: 'text-green-500' };
            case 'system': return { icon: 'la-cog', color: 'text-purple-500' };
            default: return { icon: 'la-envelope', color: 'text-gray-500' };
        }
    };

    const handleSendMessage = async () => {
        try {
            const response = await fetch('/api/recruiters/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(newMessage)
            });

            if (response.ok) {
                setNewMessage({ to: '', subject: '', content: '' });
                setShowCompose(false);
                fetchMessages();
                fetchThreads();
                alert('Message sent successfully!');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message. Please try again.');
        }
    };

    const markAsRead = async (messageId: string) => {
        try {
            await fetch(`/api/recruiters/messages/${messageId}/read`, {
                method: 'PATCH',
                credentials: 'include'
            });
            setMessages(prev => prev.map(msg =>
                msg.id === messageId ? { ...msg, isRead: true } : msg
            ));
        } catch (error) {
            console.error('Error marking message as read:', error);
        }
    };

    const unreadCount = messages.filter(m => !m.isRead).length;
    const importantCount = messages.filter(m => m.isImportant && !m.isRead).length;

    if (loading) {
        return (
            <div className="dashboard bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <DashboardRecruiterSidebar />
                <section className="user-dashboard">
                    <div className="dashboard-outer dark:bg-gray-900 dark:text-gray-100">
                        <BreadCrumb title="Messages" />
                        <MenuToggler />
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-3 text-muted">Loading messages...</p>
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
                    <BreadCrumb title="Messages" />
                    <MenuToggler />

                    <div className="row">
                        {/* Sidebar */}
                        <div className="col-xl-3 col-lg-4">
                            <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                <div className="widget-content">
                                    <div className="d-grid gap-2 mb-4">
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => setShowCompose(true)}
                                        >
                                            <i className="la la-plus me-2"></i>
                                            Compose Message
                                        </button>
                                    </div>

                                    <div className="message-navigation">
                                        <ul className="nav nav-pills flex-column">
                                            <li className="nav-item">
                                                <button
                                                    className={`nav-link w-100 text-start ${activeView === 'inbox' ? 'active' : ''}`}
                                                    onClick={() => setActiveView('inbox')}
                                                >
                                                    <i className="la la-inbox me-2"></i>
                                                    Inbox
                                                    {unreadCount > 0 && (
                                                        <span className="badge bg-primary ms-auto">{unreadCount}</span>
                                                    )}
                                                </button>
                                            </li>
                                            <li className="nav-item">
                                                <button
                                                    className={`nav-link w-100 text-start ${activeView === 'sent' ? 'active' : ''}`}
                                                    onClick={() => setActiveView('sent')}
                                                >
                                                    <i className="la la-paper-plane me-2"></i>
                                                    Sent Messages
                                                </button>
                                            </li>
                                            <li className="nav-item">
                                                <button
                                                    className={`nav-link w-100 text-start ${activeView === 'archived' ? 'active' : ''}`}
                                                    onClick={() => setActiveView('archived')}
                                                >
                                                    <i className="la la-archive me-2"></i>
                                                    Archived
                                                </button>
                                            </li>
                                        </ul>
                                    </div>

                                    {importantCount > 0 && (
                                        <div className="alert alert-warning mt-3">
                                            <i className="la la-exclamation-triangle me-2"></i>
                                            {importantCount} important unread message{importantCount > 1 ? 's' : ''}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="col-xl-9 col-lg-8">
                            {showCompose ? (
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-title">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <h4 className="dark:text-white">Compose Message</h4>
                                            <button
                                                className="btn btn-outline-secondary btn-sm"
                                                onClick={() => setShowCompose(false)}
                                            >
                                                <i className="la la-times"></i>
                                            </button>
                                        </div>
                                    </div>
                                    <div className="widget-content">
                                        <form className="default-form">
                                            <div className="form-group">
                                                <label className="dark:text-white">To</label>
                                                <input
                                                    type="text"
                                                    value={newMessage.to}
                                                    onChange={(e) => setNewMessage(prev => ({ ...prev, to: e.target.value }))}
                                                    placeholder="Enter recipient name or email"
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="dark:text-white">Subject</label>
                                                <input
                                                    type="text"
                                                    value={newMessage.subject}
                                                    onChange={(e) => setNewMessage(prev => ({ ...prev, subject: e.target.value }))}
                                                    placeholder="Enter message subject"
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="dark:text-white">Message</label>
                                                <textarea
                                                    value={newMessage.content}
                                                    onChange={(e) => setNewMessage(prev => ({ ...prev, content: e.target.value }))}
                                                    placeholder="Enter your message..."
                                                    rows={8}
                                                    required
                                                />
                                            </div>
                                            <div className="d-flex gap-2">
                                                <button
                                                    type="button"
                                                    className="btn btn-primary"
                                                    onClick={handleSendMessage}
                                                >
                                                    <i className="la la-paper-plane me-2"></i>
                                                    Send Message
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    onClick={() => setShowCompose(false)}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            ) : (
                                <div className="ls-widget dark:bg-gray-800 dark:text-white">
                                    <div className="widget-title">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <h4 className="dark:text-white">
                                                {activeView === 'inbox' ? 'Inbox' :
                                                    activeView === 'sent' ? 'Sent Messages' : 'Archived Messages'}
                                                {activeView === 'inbox' && unreadCount > 0 && (
                                                    <span className="badge bg-primary ms-2">{unreadCount} unread</span>
                                                )}
                                            </h4>
                                            <div className="d-flex gap-2">
                                                <button className="btn btn-outline-primary btn-sm">
                                                    <i className="la la-refresh me-1"></i>
                                                    Refresh
                                                </button>
                                                <button className="btn btn-outline-secondary btn-sm">
                                                    <i className="la la-cog me-1"></i>
                                                    Settings
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="widget-content">
                                        {messages.length === 0 ? (
                                            <div className="text-center py-5">
                                                <i className="la la-envelope text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                                                <h5 className="text-muted dark:text-gray-400">No messages</h5>
                                                <p className="text-muted dark:text-gray-400 mb-4">
                                                    You don't have any messages in this folder yet.
                                                </p>
                                                <button
                                                    className="btn btn-primary"
                                                    onClick={() => setShowCompose(true)}
                                                >
                                                    <i className="la la-plus me-2"></i>
                                                    Send Your First Message
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="messages-list">
                                                {messages.map((message) => {
                                                    const typeInfo = getFromTypeIcon(message.fromType);
                                                    return (
                                                        <div
                                                            key={message.id}
                                                            className={`message-item card mb-2 ${!message.isRead ? 'border-primary' : ''} dark:bg-gray-700`}
                                                            style={{ cursor: 'pointer' }}
                                                            onClick={() => markAsRead(message.id)}
                                                        >
                                                            <div className="card-body p-3">
                                                                <div className="d-flex justify-content-between align-items-start">
                                                                    <div className="flex-grow-1">
                                                                        <div className="d-flex align-items-center mb-2">
                                                                            <i className={`la ${typeInfo.icon} ${typeInfo.color} me-2`}></i>
                                                                            <h6 className={`mb-0 me-3 ${!message.isRead ? 'fw-bold' : ''} dark:text-white`}>
                                                                                {message.fromName}
                                                                            </h6>
                                                                            {!message.isRead && (
                                                                                <span className="badge bg-primary badge-sm me-2">New</span>
                                                                            )}
                                                                            {message.isImportant && (
                                                                                <i className="la la-exclamation-triangle text-warning me-2"></i>
                                                                            )}
                                                                            {message.hasAttachment && (
                                                                                <i className="la la-paperclip text-muted me-2"></i>
                                                                            )}
                                                                            <small className="text-muted dark:text-gray-400">
                                                                                {new Date(message.timestamp).toLocaleDateString()} {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                            </small>
                                                                        </div>

                                                                        <h6 className={`${!message.isRead ? 'fw-bold' : ''} dark:text-white mb-1`}>
                                                                            {message.subject}
                                                                        </h6>

                                                                        <p className="text-muted dark:text-gray-400 mb-0 small">
                                                                            {message.content.length > 120
                                                                                ? `${message.content.substring(0, 120)}...`
                                                                                : message.content
                                                                            }
                                                                        </p>
                                                                    </div>

                                                                    <div className="message-actions">
                                                                        <div className="dropdown">
                                                                            <button
                                                                                className="btn btn-outline-secondary btn-sm dropdown-toggle"
                                                                                type="button"
                                                                                data-bs-toggle="dropdown"
                                                                                onClick={(e) => e.stopPropagation()}
                                                                            >
                                                                                <i className="la la-ellipsis-h"></i>
                                                                            </button>
                                                                            <ul className="dropdown-menu">
                                                                                <li>
                                                                                    <button className="dropdown-item">
                                                                                        <i className="la la-reply me-2"></i>Reply
                                                                                    </button>
                                                                                </li>
                                                                                <li>
                                                                                    <button className="dropdown-item">
                                                                                        <i className="la la-share me-2"></i>Forward
                                                                                    </button>
                                                                                </li>
                                                                                <li>
                                                                                    <button className="dropdown-item">
                                                                                        <i className="la la-archive me-2"></i>Archive
                                                                                    </button>
                                                                                </li>
                                                                                <li><hr className="dropdown-divider" /></li>
                                                                                <li>
                                                                                    <button className="dropdown-item text-danger">
                                                                                        <i className="la la-trash me-2"></i>Delete
                                                                                    </button>
                                                                                </li>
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
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default MessagesPage;
