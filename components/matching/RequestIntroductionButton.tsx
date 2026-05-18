'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';

interface RequestIntroductionButtonProps {
    jobId: string;
    employerId: string;
    candidateId?: string;
    className?: string;
}

const RequestIntroductionButton = ({
    jobId,
    employerId,
    candidateId,
    className = ''
}: RequestIntroductionButtonProps) => {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);
    const [requested, setRequested] = useState(false);

    const handleRequest = async () => {
        if (!session?.user) {
            alert('Please log in to request an introduction');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/introductions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    candidateId: candidateId, // Use the prop directly
                    jobId,
                    employerId,
                    message: 'I am interested in this opportunity and would like to connect.',
                }),
            });

            if (response.ok) {
                setRequested(true);
                alert('Introduction requested successfully!');
            } else {
                const error = await response.json();
                alert(error.error || 'Failed to request introduction');
            }
        } catch (error) {
            console.error('Error requesting introduction:', error);
            alert('Failed to request introduction');
        } finally {
            setLoading(false);
        }
    };

    if (requested) {
        return (
            <button
                disabled
                className={`px-4 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed ${className}`}
            >
                ✓ Introduction Requested
            </button>
        );
    }

    return (
        <button
            onClick={handleRequest}
            disabled={loading}
            className={`px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 ${className}`}
        >
            {loading ? 'Requesting...' : '🤝 Request Introduction'}
        </button>
    );
};

export default RequestIntroductionButton;

