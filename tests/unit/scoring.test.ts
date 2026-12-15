import { describe, expect, it } from 'vitest';
import { caseProfile, learningScore, levelFromXp, seasonId, seasonSeed } from '@/lib/scoring';
import { RESOURCES } from '@/content/resources';

describe('PROG scores stay separate and correct', () => {
  it('learning score is 0 with nothing done and 100 with everything perfect', () => {
    expect(learningScore(new Set(), new Map()).score).toBe(0);
    const all = new Set(RESOURCES.map((r) => r.id));
    const perfect = new Map(RESOURCES.map((r) => [r.id, { correct: 3, total: 3 }]));
    expect(learningScore(all, perfect).score).toBe(100);
  });
  it('case profile weights hard cases more', () => {
    const p = caseProfile([
      { caseId: 'tiffin-churn', overall: 2, criteria: [] },
      { caseId: 'greenride-expansion', overall: 4, criteria: [] },
    ]);
    expect(p.overall).toBeCloseTo((2 * 1 + 4 * 1.5) / 2.5, 1);
  });
  it('levels every 200 XP', () => expect(levelFromXp(450)).toEqual({ level: 3, into: 50, next: 200 }));
  it('season ids are ISO weeks and seeds are stable', () => {
    expect(seasonId(new Date('2026-12-13T10:00:00Z'))).toBe('2026-W50');
    expect(seasonId(new Date('2027-01-01T10:00:00Z'))).toBe('2026-W53');
    expect(seasonSeed('2026-W50')).toBe(seasonSeed('2026-W50'));
    expect(seasonSeed('2026-W50')).not.toBe(seasonSeed('2026-W51'));
  });
});
