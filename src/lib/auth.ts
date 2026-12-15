import 'server-only';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

/** Returns the signed-in user or redirects to log-in. Always verifies with Supabase Auth, never trusts a cookie alone. */
export async function requireUser() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login');
  return { user: data.user, supabase };
}
