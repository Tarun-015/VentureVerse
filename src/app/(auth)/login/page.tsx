import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthForm } from './form';
import { supabaseServer } from '@/lib/supabase/server';
import { isAuthConfigured } from '@/lib/env';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string; error?: string }> }) {
  const params = await searchParams;
  const mode = params.mode === 'signup' ? 'signup' : 'login';
  const configured = isAuthConfigured();
  let signedIn = false;
  if (configured) {
    try { signedIn = !!(await (await supabaseServer()).auth.getUser()).data.user; } catch { /* Supabase unreachable */ }
  }
  if (signedIn) redirect('/dashboard');
  return (
    <main className="mx-auto grid min-h-screen max-w-md content-center gap-6 px-6">
      <Link href="/" className="font-display text-xl font-bold text-brand">VENTUREVERSE</Link>
      <h1 className="font-display text-3xl font-bold">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
      {!configured && (
        <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
          Accounts are not available yet: this site has not been connected to its database. You can still explore the{' '}
          <Link className="underline" href="/">home page</Link>.
        </p>
      )}
      {params.error === 'link' && (
        <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm">
          That confirmation link is invalid or has expired. Log in, or create your account again to get a new link.
        </p>
      )}
      <AuthForm mode={mode} />
      <p className="text-sm text-mute">
        {mode === 'signup' ? <>Already have an account? <Link className="underline" href="/login">Log in</Link></> : <>New here? <Link className="underline" href="/login?mode=signup">Create an account</Link></>}
      </p>
    </main>
  );
}
