import { redirect } from 'next/navigation';

export default function EmployerPipelinePage() {
    redirect('/recruiters-dashboard/unified-pipeline?view=employer-centric');
}