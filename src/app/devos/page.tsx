import { redirect } from 'next/navigation';

export default function DevOSRedirectPage() {
  redirect('/admin/dashboard');
}
