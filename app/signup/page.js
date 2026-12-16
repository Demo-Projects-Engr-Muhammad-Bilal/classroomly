import { redirect } from 'next/navigation';

export const metadata = { title: 'Sign in · Classroomly', description: 'Sign in to Classroomly.' };

export default function SignupPage() {
  redirect('/login');
}
