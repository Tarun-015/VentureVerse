import { RESOURCES } from '@/content/resources';
import { CASES } from '@/content/cases';
import { CRITERIA, DIFFICULTY_WEIGHT } from '@/content/rubric';

/** Learning score 0-100: 40% resources marked done (self-reported) + 60% best quiz results. */
export function learningScore(done: Set<string>, bestQuiz: Map<string, { correct: number; total: number }>) {
  const n = RESOURCES.length;
  const doneN = RESOURCES.filter((r) => done.has(r.id)).length;
  const quizSum = RESOURCES.reduce((s, r) => { const q = bestQuiz.get(r.id); return s + (q ? q.correct / q.total : 0); }, 0);
  return { score: Math.round((40 * doneN) / n + (60 * quizSum) / n), done: doneN, total: n, quizzes: bestQuiz.size };
}

export interface ScoredFirstAttempt { caseId: string; overall: number; criteria: { key: string; score: number }[] }
/** Case skill profile from FIRST attempts only, weighted by difficulty. */
export function caseProfile(firsts: ScoredFirstAttempt[]) {
  const acc = new Map<string, { s: number; w: number }>(CRITERIA.map((c) => [c.key, { s: 0, w: 0 }]));
  let os = 0, ow = 0;
  for (const f of firsts) {
    const level = CASES.find((c) => c.id === f.caseId)?.level ?? 'Easy';
    const w = DIFFICULTY_WEIGHT[level];
    for (const c of f.criteria) { const a = acc.get(c.key); if (a) { a.s += c.score * w; a.w += w; } }
    os += f.overall * w; ow += w;
  }
  return {
    n: firsts.length,
    overall: ow ? Math.round((os / ow) * 10) / 10 : null,
    byCriterion: CRITERIA.map((c) => { const a = acc.get(c.key)!; return { key: c.key, label: c.label, value: a.w ? Math.round((a.s / a.w) * 10) / 10 : null }; }),
  };
}

export const levelFromXp = (xp: number) => ({ level: Math.floor(xp / 200) + 1, into: xp % 200, next: 200 });

/** ISO week id such as 2026-W50. Everyone in the same week plays the same seeded world. */
export function seasonId(d = new Date()): string {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  const week = Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return `${y}-W${String(week).padStart(2, '0')}`;
}
export function seasonSeed(season: string): number {
  let h = 2166136261;
  for (const ch of season) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 1_000_000 + 1;
}

export const XP = { resource: 20, quizPass: 30, casePerPoint: 20, round: 10, finish: 50, found: 20 } as const;

export const ACHIEVEMENTS = [
  { code: 'first-case', name: 'First verdict', hint: 'Get your first case evaluated' },
  { code: 'scholar', name: 'Scholar', hint: 'Pass 3 Academy quizzes' },
  { code: 'sharp', name: 'Sharp analyst', hint: 'Score 4.0 or more on a case' },
  { code: 'all-rounder', name: 'All-rounder', hint: 'Solve cases in 4 different domains' },
  { code: 'in-the-black', name: 'In the black', hint: 'Make a monthly profit in Startup World' },
  { code: 'never-out', name: 'Never out of stock', hint: 'Go 3 months in a row without a stock-out' },
  { code: 'survivor', name: 'Survived a year', hint: 'Finish all 12 months' },
  { code: 'season-player', name: 'Season player', hint: 'Finish a weekly season run' },
] as const;
