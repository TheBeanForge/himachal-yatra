import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin';
import { currentUser } from '@/lib/auth';
import { login } from '../actions';

export default async function P() {
  if (await currentUser()) redirect('/admin/enquiries');
  return (
    <main className="loginbox">
      <LoginForm action={login} />
    </main>
  );
}
