import { redirect } from 'next/navigation';

export default function RootPage() {
  // Root page redirects - in production, this could show a landing page
  // or redirect to a default dashboard
  redirect('/hr/default');
}
