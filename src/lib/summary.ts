import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { caseProfile, learningScore, levelFromXp } from '@/lib/scoring';
import { companyScore, type GameState } from '@/lib/sim/engine';

/** Everything the dashboard and progress pages need, read under RLS as the student. */
export async function loadSummary(supabase: SupabaseClient) {
  const [profile, progress, quizzes, evals, companies, xp, ach] = await Promise.all([
    supabase.from('profiles').select('*').single(),
    supabase.from('resource_progress').select('resource_id, done'),
    supabase.from('quiz_attempts').select('resource_id, correct, total, created_at'),
    supabase.from('evaluations').select('overall, criteria, created_at, case_submissions(case_id, attempt)'),
    supabase.from('sim_companies').select('id, name, mode, season, status, score, state, updated_at').order('updated_at', { ascending: false }),
    supabase.from('xp_events').select('amount'),
    supabase.from('achievements').select('code, earned_at'),
  ]);
  const best = new Map<string, { correct: number; total: number }>();
  for (const q of quizzes.data ?? []) { const b = best.get(q.resource_id); if (!b || q.correct > b.correct) best.set(q.resource_id, { correct: q.correct, total: q.total }); }
  const learning = learningScore(new Set((progress.data ?? []).filter((p) => p.done).map((p) => p.resource_id)), best);
  type E = { overall: number; criteria: { key: string; score: number }[]; created_at: string; case_submissions: { case_id: string; attempt: number } | null };
  const ev = (evals.data ?? []) as unknown as E[];
  const firsts = ev.filter((e) => e.case_submissions?.attempt === 1).map((e) => ({ caseId: e.case_submissions!.case_id, overall: Number(e.overall), criteria: e.criteria }));
  const cases = caseProfile(firsts);
  const list = companies.data ?? [];
  const active = list.find((c) => c.status === 'active');
  const scored = list.filter((c) => c.score !== null);
  const totalXp = (xp.data ?? []).reduce((s, x) => s + x.amount, 0);
  return {
    profile: profile.data, learning, cases, evaluations: ev,
    company: {
      active: active ? { ...active, state: active.state as GameState } : null,
      best: scored.length ? Math.max(...scored.map((c) => c.score as number)) : null,
      latestScore: active && (active.state as GameState).history.length ? companyScore(active.state as GameState) : scored[0]?.score ?? null,
      all: list,
    },
    xp: { total: totalXp, ...levelFromXp(totalXp) },
    achievements: new Map((ach.data ?? []).map((a) => [a.code, a.earned_at as string])),
  };
}
