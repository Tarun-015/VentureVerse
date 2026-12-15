import { describe, expect, it } from 'vitest';
import { capacity, companyScore, econOf, newGame, resolveRound, type Decisions, type GameState } from '@/lib/sim/engine';
import { SCENARIOS, type ScenarioRef } from '@/lib/sim/scenarios';

// SIM-04: scripted strategies over many seeded worlds, for every business scenario. Good play must beat naive play.
// Bots think in archetype units (a ₹175 product) and are scaled to each scenario's prices and unit counts.
type Bot = (s: GameState) => Decisions;

function bots(ref: ScenarioRef): Record<string, Bot> {
  const e = econOf({ scenario: ref });
  const S = e.scale, goods = e.kind === 'goods';
  const P = (p: number) => Math.round(p * S);
  const U = (u: number) => (goods ? Math.max(0, Math.round(u / S)) : 0);
  const fixed = (d: Omit<Decisions, 'hireOps' | 'hireGrowth'>): Bot => () => ({ ...d, hireOps: 0, hireGrowth: 0 });
  return {
    nothing: fixed({ price: P(150), quality: 'basic', digital: 0, sampling: 0, produce: 0 }),
    overspend: fixed({ price: P(170), quality: 'premium', digital: 400_000, sampling: 200_000, produce: U(1000) }),
    highprice: fixed({ price: P(320), quality: 'premium', digital: 100_000, sampling: 50_000, produce: U(3000) }),
    balanced: fixed({ price: P(175), quality: 'premium', digital: 100_000, sampling: 50_000, produce: U(3500) }),
    adaptive: (s) => {
      const last = s.history.at(-1);
      const rich = s.cash > 500_000;
      const d: Decisions = { price: P(175), quality: 'premium', digital: rich ? 150_000 : 60_000, sampling: rich ? 60_000 : 20_000, hireOps: 0, hireGrowth: 0, produce: 0 };
      if (goods) {
        const forecast = last ? Math.round((last.demand + last.bulk) * 1.25) : U(3000);
        const capNow = capacity(s, { hireOps: 0 });
        d.hireOps = forecast - s.stock > capNow && s.cash > 600_000 ? Math.min(3, Math.ceil((forecast - s.stock - capNow) / e.capPerOps)) : 0;
        d.produce = Math.max(0, Math.min(capacity(s, d), forecast - s.stock));
        if (s.event === 'scare') d.produce = Math.round(d.produce * 0.7);
      } else {
        // Keep room for next month's expected sign-ups; never let the team get overstretched.
        const need = (s.customers ?? 0) + (last ? Math.round(last.demand * 1.1) : 0);
        const capNow = capacity(s, { hireOps: 0 });
        d.hireOps = need > capNow && s.cash > 400_000 ? Math.min(e.maxHire, Math.ceil((need - capNow) / e.capPerOps)) : 0;
      }
      return d;
    },
  };
}

function play(bot: Bot, seed: number, ref: ScenarioRef): GameState {
  let s = newGame('bot', seed, ref);
  while (s.status === 'active') {
    let d = bot(s);
    let o = resolveRound(s, d);
    if (o.errors) { d = { ...d, takeLoan: s.loan === 0 }; o = resolveRound(s, d); }
    while (o.errors && (d.produce > 0 || d.digital > 0)) {
      d = { ...d, produce: Math.floor(d.produce * 0.7), digital: Math.floor(d.digital * 0.7), sampling: Math.floor(d.sampling * 0.7), hireOps: Math.min(0, d.hireOps) };
      o = resolveRound(s, d);
    }
    if (o.errors) { d = { ...d, hireOps: 0, hireGrowth: 0 }; o = resolveRound(s, d); }
    if (o.errors) throw new Error(o.errors.join('; '));
    s = o.state;
  }
  return s;
}

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
export function runBalance(ref: ScenarioRef, n: number) {
  return Object.fromEntries(Object.entries(bots(ref)).map(([name, bot]) => {
    const runs = Array.from({ length: n }, (_, i) => play(bot, i + 1, ref));
    return [name, {
      survive: runs.filter((r) => r.status === 'finished').length / n,
      profit: median(runs.map((r) => r.cum.profit)),
      score: median(runs.map(companyScore)),
    }];
  })) as Record<string, { survive: number; profit: number; score: number }>;
}

const refs: ScenarioRef[] = [
  ...SCENARIOS.map((s) => ({ id: s.id })),
  { id: 'custom', custom: { product: 'Dog treats', unitOne: 'pack', unitMany: 'packs', kind: 'goods', price: 400 } },
  { id: 'custom', custom: { product: 'Music lessons', unitOne: 'learner', unitMany: 'learners', kind: 'subscription', price: 2500 } },
];

for (const ref of refs.filter((r) => !process.env.ONLY || r.id === process.env.ONLY)) {
  const label = ref.custom ? `custom ${ref.custom.kind} (${ref.custom.product})` : ref.id;
  const N = ref.id === 'coldbrew' ? 1000 : 300;
  describe(`SIM-04 balance: ${label}`, () => {
    const r = runBalance(ref, N);
    if (process.env.PRINT_BALANCE) console.log(label, JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, `${Math.round(v.survive * 100)}% ${(v.profit / 1e5).toFixed(1)}L s${v.score}`]))));
    it('doing nothing fails', () => { expect(r.nothing!.profit).toBeLessThan(0); expect(r.nothing!.score).toBeLessThan(50); });
    it('overspending is punished', () => expect(r.overspend!.profit).toBeLessThan(r.balanced!.profit));
    it('overpricing is punished', () => expect(r.highprice!.profit).toBeLessThan(r.balanced!.profit));
    it('a balanced plan survives at least 80% of worlds', () => expect(r.balanced!.survive).toBeGreaterThanOrEqual(0.8));
    it('adapting to signals beats a fixed plan', () => expect(r.adaptive!.profit).toBeGreaterThan(r.balanced!.profit));
  });
}
