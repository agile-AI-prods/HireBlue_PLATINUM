"use client";
import { useState } from 'react';
import { useSession } from 'next-auth/react';

interface EmployerContactPanelProps {
    candidateId: string;
    candidate: any;
}

export default function EmployerContactPanel({ candidateId, candidate }: EmployerContactPanelProps) {
    const { data: session } = useSession();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) return;

        setIsSubmitting(true);
        try {
            const response = await fetch('/api/contact-candidate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    candidateId,
                    message: message.trim(),
                    employerId: session?.user?.id,
                }),
            });

            if (response.ok) {
                setIsSubmitted(true);
                setMessage('');
            } else {
                console.error('Failed to send message');
            }
        } catch (error) {
            console.error('Error sending message:', error);
        }
        setIsSubmitting(false);
    };

    // Only show for employers and recruiters
    if (session?.user?.role !== 'employer' && session?.user?.role !== 'recruiter') {
        return null;
    }

    if (isSubmitted) {
        return (
            <div className="sidebar-widget contact-panel-widget">
                <h4 className="widget-title">📧 Contact Candidate</h4>
                <div className="widget-content">
                    <div className="success-message">
                        <div className="success-icon">✅</div>
                        <p>Your message has been sent successfully!</p>
                        <p className="success-note">The candidate will be notified and can respond through their dashboard.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="sidebar-widget contact-panel-widget">
            <h4 className="widget-title">📧 Contact Candidate</h4>
            <div className="widget-content">
                <div className="candidate-info">
                    <p><strong>Contacting:</strong> {candidate?.name}</p>
                    <p><strong>Position:</strong> {candidate?.designation}</p>
                </div>

                <form onSubmit={handleSubmit} className="contact-form">
                    <div className="form-group">
                        <label htmlFor="message">Your Message:</label>
                        <textarea
                            id="message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Introduce yourself and explain why you're interested in this candidate..."
                            rows={4}
                            required
                            disabled={isSubmitting}
                        />
                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="theme-btn btn-style-one"
                            disabled={isSubmitting || !message.trim()}
                        >
                            {isSubmitting ? 'Sending...' : 'Send Message'}
                        </button>
                    </div>
                </form>

                <div className="contact-info">
                    <p className="info-note">
                        <i className="icon flaticon-info"></i>
                        This message will be sent to the candidate's dashboard. They can respond directly to you.
                    </p>
                </div>
            </div>
        </div>
    );
}
