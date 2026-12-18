import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { isAuthConfigured } from '@/lib/env';

/** Data export (test AUTH-05): every row the student owns, read under RLS so nothing else can leak. */
export async function GET() {
  if (!isAuthConfigured()) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const tables = ['profiles', 'resource_progress', 'quiz_attempts', 'case_drafts', 'case_submissions', 'evaluations', 'score_disputes', 'sim_companies', 'sim_rounds', 'xp_events', 'achievements'];
  const out: Record<string, unknown> = { exported_at: new Date().toISOString(), email: auth.user.email };
  for (const t of tables) out[t] = (await supabase.from(t).select('*')).data ?? [];
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: { 'content-type': 'application/json', 'content-disposition': 'attachment; filename="ventureverse-my-data.json"' },
  });
}
