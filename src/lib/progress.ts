import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';

/** Awards XP once per (source, sourceId). Safe to call repeatedly. */
export async function awardXp(admin: SupabaseClient, userId: string, source: string, sourceId: string, amount: number) {
  await admin.from('xp_events').upsert(
    { user_id: userId, source, source_id: sourceId, amount: Math.max(0, Math.min(500, Math.round(amount))) },
    { onConflict: 'user_id,source,source_id', ignoreDuplicates: true },
  );
}

/** Re-checks every achievement rule against stored data and records new ones. Returns codes newly earned. */
export async function refreshAchievements(admin: SupabaseClient, userId: string): Promise<string[]> {
  const [{ data: have }, { data: evals }, { data: quizzes }, { data: subs }, { data: companies }, { data: rounds }] = await Promise.all([
    admin.from('achievements').select('code').eq('user_id', userId),
    admin.from('evaluations').select('overall').eq('user_id', userId),
    admin.from('quiz_attempts').select('resource_id, correct, total').eq('user_id', userId),
    admin.from('case_submissions').select('case_id').eq('user_id', userId).eq('status', 'evaluated'),
    admin.from('sim_companies').select('mode, status').eq('user_id', userId),
    admin.from('sim_rounds').select('company_id, round_no, report').eq('user_id', userId).order('round_no'),
  ]);
  const owned = new Set((have ?? []).map((a) => a.code));
  const { CASES } = await import('@/content/cases');
  const domains = new Set((subs ?? []).map((s) => CASES.find((c) => c.id === s.case_id)?.domain).filter(Boolean));
  const passed = new Set((quizzes ?? []).filter((q) => q.correct * 3 >= q.total * 2).map((q) => q.resource_id));
  const byCompany = new Map<string, { lost: number; profit: number }[]>();
  for (const r of rounds ?? []) {
    const list = byCompany.get(r.company_id) ?? [];
    list.push({ lost: r.report.lost, profit: r.report.profit });
    byCompany.set(r.company_id, list);
  }
  const streak3 = [...byCompany.values()].some((l) => l.some((_, i) => i >= 2 && l.slice(i - 2, i + 1).every((x) => x.lost === 0)));
  const rules: Record<string, boolean> = {
    'first-case': (evals ?? []).length > 0,
    scholar: passed.size >= 3,
    sharp: (evals ?? []).some((e) => Number(e.overall) >= 4),
    'all-rounder': domains.size >= 4,
    'in-the-black': [...byCompany.values()].some((l) => l.some((x) => x.profit > 0)),
    'never-out': streak3,
    survivor: (companies ?? []).some((c) => c.status === 'finished'),
    'season-player': (companies ?? []).some((c) => c.mode === 'season' && (c.status === 'finished' || c.status === 'bankrupt')),
  };
  const fresh = Object.entries(rules).filter(([code, ok]) => ok && !owned.has(code)).map(([code]) => code);
  if (fresh.length) await admin.from('achievements').upsert(fresh.map((code) => ({ user_id: userId, code })), { onConflict: 'user_id,code', ignoreDuplicates: true });
  return fresh;
}
