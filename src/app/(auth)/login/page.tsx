import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthForm } from './form';
import { supabaseServer } from '@/lib/supabase/server';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const mode = (await searchParams).mode === 'signup' ? 'signup' : 'login';
  let signedIn = false;
  try { signedIn = !!(await (await supabaseServer()).auth.getUser()).data.user; } catch { /* auth not configured */ }
  if (signedIn) redirect('/dashboard');
  return (
    <main className="mx-auto grid min-h-screen max-w-md content-center gap-6 px-6">
      <Link href="/" className="font-display text-xl font-bold text-brand">VENTUREVERSE</Link>
      <h1 className="font-display text-3xl font-bold">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
      <AuthForm mode={mode} />
      <p className="text-sm text-mute">
        {mode === 'signup' ? <>Already have an account? <Link className="underline" href="/login">Log in</Link></> : <>New here? <Link className="underline" href="/login?mode=signup">Create an account</Link></>}
      </p>
    </main>
  );
}
