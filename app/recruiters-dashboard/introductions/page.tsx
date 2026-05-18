import { redirect } from 'next/navigation';

export default function IntroductionsPage() {
    redirect('/recruiters-dashboard/unified-pipeline?view=introductions');
}