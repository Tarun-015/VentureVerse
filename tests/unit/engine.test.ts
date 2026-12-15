import { describe, expect, it } from 'vitest';
import { newGame, resolveRound, scenarioOf, validate, type Decisions, type GameState } from '@/lib/sim/engine';
import { customScenario } from '@/lib/sim/scenarios';

const base: Decisions = { price: 175, quality: 'premium', digital: 100_000, sampling: 50_000, produce: 3000, hireOps: 0, hireGrowth: 0 };

describe('simulation engine', () => {
  it('SIM-01 is deterministic', () => {
    const g = newGame('A', 42);
    expect(resolveRound(g, base)).toEqual(resolveRound(g, base));
  });

  it('SIM-01 never mutates its input state', () => {
    const g = newGame('A', 42);
    const before = JSON.stringify(g);
    resolveRound(g, base);
    expect(JSON.stringify(g)).toBe(before);
  });

  it('SIM-02 cash moves by exactly the booked flows', () => {
    const g = newGame('A', 7);
    const out = resolveRound(g, base);
    if (out.errors) throw new Error(out.errors.join());
    const r = out.report;
    const expected = g.cash - (r.marketing + r.produced * r.unitCost + r.hiring) + r.revenue - r.salaries - r.rent - r.interest;
    expect(out.state.cash).toBe(expected);
  });

  it('SIM-02 sells no more than stock on hand and records lost demand', () => {
    const out = resolveRound(newGame('A', 7), { ...base, produce: 0, digital: 400_000 });
    if (out.errors) throw new Error(out.errors.join());
    expect(out.report.sold).toBeLessThanOrEqual(1000);
    expect(out.report.lost).toBeGreaterThan(0);
  });

  it('SIM-03 rejects invalid decisions and leaves state unchanged', () => {
    const g = newGame('A', 7);
    expect(validate(g, { ...base, digital: 5_000_000 })).not.toHaveLength(0);
    expect(validate(g, { ...base, price: 20 })).not.toHaveLength(0);
    expect(validate(g, { ...base, produce: 999_999 })).not.toHaveLength(0);
    expect(validate(g, { ...base, hireOps: -5 })).not.toHaveLength(0);
    expect(validate(g, { ...base, produce: 10.5 })).not.toHaveLength(0);
    expect(resolveRound(g, { ...base, digital: 5_000_000 }).state).toBeUndefined();
  });

  it('SIM-03 a resignation never leaves the player unable to continue', () => {
    const g: GameState = { ...newGame('A', 1), ops: 1, event: 'quit' };
    expect(validate(g, { ...base, produce: 0 })).toEqual([]);
  });

  it('SIM-05 replaying the decisions with the seed reproduces the final state', () => {
    let g = newGame('A', 99);
    const log: Decisions[] = [];
    while (g.status === 'active') {
      let d = { ...base };
      let out = resolveRound(g, d);
      if (out.errors) { d = { ...d, produce: 0, digital: 0, sampling: 0 }; out = resolveRound(g, d); }
      if (out.errors) throw new Error(out.errors.join());
      log.push(d);
      g = out.state;
    }
    let h = newGame('A', 99);
    for (const d of log) { const o = resolveRound(h, d); if (o.errors) throw new Error(o.errors.join()); h = o.state; }
    expect(h).toEqual(g);
  });
});

describe('business scenarios', () => {
  const school = { id: 'school' } as const;
  const sub = (g: GameState): Decisions => ({ price: 3000, quality: 'premium', digital: 100_000, sampling: 50_000, produce: 0, hireOps: 0, hireGrowth: 0 });

  it('companies saved before scenarios existed still load as cold brew', () => {
    const legacy = { ...newGame('Old', 5) } as GameState;
    delete legacy.scenario;
    expect(scenarioOf(legacy).id).toBe('coldbrew');
    const out = resolveRound(legacy, base);
    expect(out.errors).toBeUndefined();
  });

  it('subscription rounds are deterministic and cash moves by exactly the booked flows', () => {
    const g = newGame('S', 11, school);
    expect(resolveRound(g, sub(g))).toEqual(resolveRound(g, sub(g)));
    const out = resolveRound(g, sub(g));
    if (out.errors) throw new Error(out.errors.join());
    const r = out.report;
    expect(out.state.cash).toBe(g.cash - r.marketing - r.hiring + r.revenue - r.cogs - r.salaries - r.rent - r.interest);
    expect(out.state.customers).toBe((g.customers ?? 0) - (r.churned ?? 0) + r.sold);
  });

  it('subscriptions never take more new customers than the team can serve', () => {
    let g = newGame('S', 3, school);
    for (let i = 0; i < 6 && g.status === 'active'; i++) {
      const out = resolveRound(g, { ...sub(g), digital: 300_000, sampling: 200_000, takeLoan: i === 0 });
      if (out.errors) break;
      expect(out.report.sold).toBeLessThanOrEqual(Math.max(0, out.report.capacity - ((g.customers ?? 0) - (out.report.churned ?? 0))));
      g = out.state;
    }
  });

  it('a higher price and lower quality make more customers leave', () => {
    const g = newGame('S', 3, school);
    const cheapGood = resolveRound(g, sub(g));
    const dearBasic = resolveRound(g, { ...sub(g), price: 6500, quality: 'basic' });
    if (cheapGood.errors || dearBasic.errors) throw new Error('invalid');
    expect(dearBasic.report.churnRate!).toBeGreaterThan(cheapGood.report.churnRate!);
  });

  it('subscription businesses cannot make stock', () => {
    const g = newGame('S', 3, school);
    expect(validate(g, { ...sub(g), produce: 100 })).not.toHaveLength(0);
  });

  it('prices are checked against each scenario’s own range', () => {
    const g = newGame('S', 3, school);
    expect(validate(g, { ...sub(g), price: 175 })).not.toHaveLength(0);
    const tee = newGame('T', 3, { id: 'apparel' });
    expect(validate(tee, { ...base, price: 1000, produce: 300 })).toEqual([]);
  });

  it('a scaled scenario has the same rupee results as cold brew', () => {
    const a = resolveRound(newGame('A', 21), base);
    const b = resolveRound(newGame('B', 21, { id: 'apparel' }), { ...base, price: 175 * 6, produce: 500 });
    if (a.errors || b.errors) throw new Error('invalid');
    expect(Math.abs(b.report.revenue - a.report.revenue) / a.report.revenue).toBeLessThan(0.02);
  });

  it('custom products get a sane price range around the typical price', () => {
    const sc = customScenario({ product: 'Dog treats', unitOne: 'pack', unitMany: 'packs', kind: 'goods', price: 400 });
    expect(sc.price.min).toBeLessThan(400);
    expect(sc.price.max).toBeGreaterThan(400);
    expect(sc.unit.many).toBe('packs');
  });
});
