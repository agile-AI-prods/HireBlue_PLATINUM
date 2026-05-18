import { redirect } from 'next/navigation'

export default function InterviewsPage() {
    redirect('/recruiters-dashboard/unified-pipeline?view=interviews');
}