"use client";
import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import io, { Socket } from 'socket.io-client';

interface Message {
    id: string;
    conversationId: string;
    message: string;
    senderId: string;
    senderName: string;
    senderType: 'candidate' | 'employer' | 'recruiter';
    timestamp: string;
    isRead: boolean;
}

interface RealTimeChatProps {
    conversationId: string;
    recipientName: string;
    recipientType: 'candidate' | 'employer' | 'recruiter';
    className?: string;
}

const RealTimeChat = ({ conversationId, recipientName, recipientType, className = '' }: RealTimeChatProps) => {
    const { data: session } = useSession();
    const [socket, setSocket] = useState<Socket | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [userTyping, setUserTyping] = useState<string | null>(null);
    const [connected, setConnected] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!session?.user?.id) return;

        // Initialize socket connection
        const newSocket = io({
            path: '/api/socket.io'
        });

        newSocket.on('connect', () => {
            console.log('Connected to socket server');
            setConnected(true);

            // Join user room for notifications
            newSocket.emit('join-user-room', session.user.id);

            // Join conversation room
            newSocket.emit('join-conversation', conversationId);
        });

        newSocket.on('disconnect', () => {
            console.log('Disconnected from socket server');
            setConnected(false);
        });

        // Listen for new messages
        newSocket.on('new-message', (message: Message) => {
            setMessages(prev => [...prev, message]);
            scrollToBottom();
        });

        // Listen for typing indicators
        newSocket.on('user-typing', (data: { conversationId: string; userName: string }) => {
            if (data.conversationId === conversationId) {
                setUserTyping(data.userName);
            }
        });

        newSocket.on('user-stopped-typing', (data: { conversationId: string; userName: string }) => {
            if (data.conversationId === conversationId) {
                setUserTyping(null);
            }
        });

        // Listen for read receipts
        newSocket.on('message-read-receipt', (data: { messageId: string; conversationId: string; userId: string }) => {
            if (data.conversationId === conversationId) {
                setMessages(prev => prev.map(msg =>
                    msg.id === data.messageId ? { ...msg, isRead: true } : msg
                ));
            }
        });

        setSocket(newSocket);

        // Load existing messages
        loadMessages();

        return () => {
            newSocket.emit('leave-conversation', conversationId);
            newSocket.disconnect();
        };
    }, [session?.user?.id, conversationId]);

    const loadMessages = async () => {
        try {
            const response = await fetch(`/api/messages/conversation/${conversationId}`, {
                credentials: 'include'
            });
            if (response.ok) {
                const result = await response.json();
                setMessages(result.data || []);
                scrollToBottom();
            }
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    };

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!newMessage.trim() || !socket || !session?.user) return;

        const messageData = {
            conversationId,
            message: newMessage.trim(),
            senderId: session.user.id!,
            senderName: session.user.name || 'User',
            senderType: 'recruiter' as const, // Adjust based on user role
            timestamp: new Date().toISOString()
        };

        // Emit message through socket
        socket.emit('send-message', messageData);

        // Add message to local state immediately
        const localMessage: Message = {
            id: `temp_${Date.now()}`,
            ...messageData,
            isRead: false
        };
        setMessages(prev => [...prev, localMessage]);

        // Save message to database
        try {
            await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(messageData)
            });
        } catch (error) {
            console.error('Error saving message:', error);
        }

        setNewMessage('');
        handleStopTyping();
        scrollToBottom();
    };

    const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNewMessage(e.target.value);

        if (!isTyping && socket && session?.user?.name) {
            setIsTyping(true);
            socket.emit('typing-start', {
                conversationId,
                userName: session.user.name
            });
        }

        // Clear existing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Set new timeout to stop typing indicator
        typingTimeoutRef.current = setTimeout(() => {
            handleStopTyping();
        }, 2000);
    };

    const handleStopTyping = () => {
        if (isTyping && socket && session?.user?.name) {
            setIsTyping(false);
            socket.emit('typing-stop', {
                conversationId,
                userName: session.user.name
            });
        }

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }
    };

    const formatTime = (timestamp: string) => {
        return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className={`real-time-chat ${className}`}>
            <div className="chat-header border-bottom p-3 bg-light dark:bg-gray-700">
                <div className="d-flex justify-content-between align-items-center">
                    <div>
                        <h6 className="mb-0 dark:text-white">{recipientName}</h6>
                        <small className="text-muted dark:text-gray-400 text-capitalize">{recipientType}</small>
                    </div>
                    <div className="connection-status">
                        <span className={`badge ${connected ? 'bg-success' : 'bg-danger'}`}>
                            {connected ? 'Online' : 'Offline'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="chat-messages" style={{ height: '400px', overflowY: 'auto', padding: '15px' }}>
                {messages.length === 0 ? (
                    <div className="text-center text-muted dark:text-gray-400 py-5">
                        <i className="la la-comment-o mb-2" style={{ fontSize: '2rem' }}></i>
                        <p>No messages yet. Start the conversation!</p>
                    </div>
                ) : (
                    messages.map((message) => {
                        const isOwn = message.senderId === session?.user?.id;
                        return (
                            <div
                                key={message.id}
                                className={`message-bubble mb-3 ${isOwn ? 'text-end' : 'text-start'}`}
                            >
                                <div
                                    className={`d-inline-block p-3 rounded-3 max-width-75 ${isOwn
                                            ? 'bg-primary text-white'
                                            : 'bg-light dark:bg-gray-600 dark:text-white'
                                        }`}
                                    style={{ maxWidth: '75%' }}
                                >
                                    {!isOwn && (
                                        <div className="message-sender small fw-bold mb-1">
                                            {message.senderName}
                                        </div>
                                    )}
                                    <div className="message-content">{message.message}</div>
                                    <div className={`message-time small mt-1 ${isOwn ? 'text-white-50' : 'text-muted'}`}>
                                        {formatTime(message.timestamp)}
                                        {isOwn && message.isRead && (
                                            <i className="la la-check-double ms-1"></i>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}

                {userTyping && (
                    <div className="typing-indicator text-muted dark:text-gray-400 small mb-3">
                        <i className="la la-circle text-primary me-1"></i>
                        {userTyping} is typing...
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <div className="chat-input border-top p-3">
                <form onSubmit={handleSendMessage}>
                    <div className="input-group">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Type your message..."
                            value={newMessage}
                            onChange={handleTyping}
                            onBlur={handleStopTyping}
                            disabled={!connected}
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={!newMessage.trim() || !connected}
                        >
                            <i className="la la-paper-plane"></i>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RealTimeChat;
