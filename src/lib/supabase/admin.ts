import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { publicEnv } from '@/lib/env';
import { serverEnv } from '@/lib/env.server';

/**
 * Service-role client. Bypasses row-level security, so it is used ONLY in server actions,
 * ONLY after the caller's identity has been checked with requireUser(), and ONLY to write
 * scored records (quiz attempts, submissions, evaluations, game rounds, XP) for that user.
 */
export function supabaseAdmin() {
  return createClient(publicEnv().NEXT_PUBLIC_SUPABASE_URL, serverEnv().SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
