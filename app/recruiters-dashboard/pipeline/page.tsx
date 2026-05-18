import { redirect } from 'next/navigation';

export default function PipelinePage() {
    redirect('/recruiters-dashboard/unified-pipeline?view=kanban');
}