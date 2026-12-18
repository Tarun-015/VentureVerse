import 'server-only';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { isAuthConfigured } from '@/lib/env';

/** Returns the signed-in user or redirects to log-in. Always verifies with Supabase Auth, never trusts a cookie alone. */
export async function requireUser() {
  // A deployment without its Supabase settings can't have signed-in users:
  // send visitors to the log-in page, which explains, instead of a 500 error.
  if (!isAuthConfigured()) redirect('/login?setup=1');
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login');
  return { user: data.user, supabase };
}
