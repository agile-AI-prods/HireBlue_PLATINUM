'use client';

import dynamic from 'next/dynamic';

// Import pipeline component with no SSR (needed for drag-and-drop)
const RecruiterPipeline = dynamic(
    () => import('./RecruiterPipeline'),
    { ssr: false }
);

export default function PipelineWrapper() {
    return <RecruiterPipeline />;
}
