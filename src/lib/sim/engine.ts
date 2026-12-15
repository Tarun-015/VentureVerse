/**
 * VENTUREVERSE simulation engine.
 * Pure and deterministic: no I/O, no Date.now(), no Math.random().
 * resolveRound(state, decisions) always returns the same result for the same inputs.
 *
 * The business being run comes from state.scenario (see scenarios.ts). Two models are supported:
 *   goods        – produce stock, sell it, unsold stock expires
 *   subscription – sign up customers who pay every month until they leave (churn)
 */
import { econ, getScenario, type Econ, type EventKey, type Scenario, type ScenarioRef, type Tier } from './scenarios';

export type { EventKey, Scenario, ScenarioRef } from './scenarios';
export type Quality = Tier;
export type Status = 'active' | 'bankrupt' | 'finished';

export interface Decisions {
  price: number;
  quality: Quality;
  digital: number;
  sampling: number;
  /** Goods only: units to make this month. Always 0 for subscription businesses. */
  produce: number;
  hireOps: number;
  hireGrowth: number;
  takeLoan?: boolean;
}

export interface Cause { size: number; tone: 'good' | 'bad'; text: string }

export interface RoundReport {
  round: number; event: EventKey | null; price: number; quality: Quality; produced: number; unitCost: number;
  awarenessBefore: number; awareness: number; buyers: number; demand: number; sold: number; bulk: number; lost: number; spoiled: number;
  revenue: number; cogs: number; marketing: number; salaries: number; rent: number; interest: number; hiring: number; spoilCost: number; profit: number;
  cash: number; stock: number; marketShare: number; rivalPrices: number[]; capacity: number; decisions: Decisions; causes: Cause[];
  /** Subscription only: paying customers at month end, and how many left this month. */
  customers?: number; churned?: number; churnRate?: number;
}

export interface GameState {
  name: string; seed: number; round: number; status: Status;
  cash: number; awareness: number; stock: number; ops: number; growth: number; loan: number; cutLeft: number;
  event: EventKey | null; lastDemand: number;
  cum: { revenue: number; profit: number; lost: number; sold: number; shareSum: number };
  history: RoundReport[];
  /** Which business this is. Missing on companies founded before scenarios existed: they are cold brew. */
  scenario?: ScenarioRef;
  /** Subscription only: paying customers right now. */
  customers?: number;
}

/** Cold-brew numbers, kept for callers and tests that use the original constants. */
const CB = econ(getScenario({ id: 'coldbrew' }));
export const PARAMS = {
  rounds: CB.rounds, startCash: CB.startCash, market: CB.market, perBuyer: CB.perBuyer,
  a0: CB.a0, decay: CB.decay, aMax: CB.aMax, k: CB.k, growthBoost: CB.growthBoost,
  bq: CB.bq, bp: CB.bp, outside: CB.outside,
  quality: { basic: { q: CB.quality.basic, cost: CB.cost.basic, label: 'Classic' }, premium: { q: CB.quality.premium, cost: CB.cost.premium, label: 'Single-origin' } } as Record<Quality, { q: number; cost: number; label: string }>,
  rivals: [{ name: 'Chillbrew', price: CB.rivals[0]!.price, q: CB.rivals[0]!.q }, { name: 'BeanBolt', price: CB.rivals[1]!.price, q: CB.rivals[1]!.q }],
  capBase: CB.capBase, capPerOps: CB.capPerOps,
  salary: CB.salary, hireFee: CB.hireFee, severance: CB.severance, rent: CB.rent, spoil: CB.spoil,
  loan: CB.loan, start: { ops: CB.start.ops, growth: CB.start.growth, stock: CB.start.stock }, eventChance: CB.eventChance,
} as const;

/** Event text for the default scenario. Use scenarioOf(state).events for the business being played. */
export const EVENTS = getScenario({ id: 'coldbrew' }).events;
const EVENT_KEYS = Object.keys(EVENTS) as EventKey[];

export const scenarioOf = (s: Pick<GameState, 'scenario'>): Scenario => getScenario(s.scenario);
export const econOf = (s: Pick<GameState, 'scenario'>): Econ => econ(scenarioOf(s));

/** mulberry32: small, fast, seedable PRNG. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function drawEvent(seed: number, round: number): EventKey | null {
  const r = rng(seed * 7919 + round * 104729);
  if (r() > PARAMS.eventChance) return null;
  return EVENT_KEYS[Math.floor(r() * EVENT_KEYS.length)] ?? null;
}

export function newGame(name: string, seed: number, scenario: ScenarioRef = { id: 'coldbrew' }): GameState {
  const e = econ(getScenario(scenario));
  const g: GameState = {
    name, seed, round: 1, status: 'active',
    cash: e.startCash, awareness: e.a0, stock: e.start.stock,
    ops: e.start.ops, growth: e.start.growth, loan: 0, cutLeft: 0,
    event: null, lastDemand: 0, cum: { revenue: 0, profit: 0, lost: 0, sold: 0, shareSum: 0 }, history: [],
    scenario,
  };
  if (e.kind === 'subscription') g.customers = e.start.customers;
  return g;
}

/** Starting decisions that a sensible first-time player would pick, in the scenario's own units. */
export function suggestedDecisions(s: GameState): Decisions {
  const sc = scenarioOf(s), e = econ(sc);
  const goods = e.kind === 'goods';
  return {
    price: sc.price.start, quality: 'premium', digital: 80_000, sampling: 40_000,
    produce: goods ? Math.min(capacity(s, { hireOps: 0 }), Math.round(2500 / e.scale / e.produceStep) * e.produceStep) : 0,
    hireOps: 0, hireGrowth: 0, takeLoan: false,
  };
}

const int = (n: number | undefined) => Math.trunc(n ?? 0);
const opsBase = (s: GameState) => Math.max(1, s.ops - (s.event === 'quit' ? 1 : 0));
const opsAfter = (s: GameState, d: Pick<Decisions, 'hireOps'>) => opsBase(s) + int(d.hireOps);

/** Goods: units the team can make this month. Subscription: customers the team can serve. */
export function capacity(s: GameState, d: Pick<Decisions, 'hireOps'>): number {
  const e = econOf(s);
  const c = e.capBase + e.capPerOps * opsAfter(s, d);
  return Math.floor(c * (s.event === 'delay' && e.kind === 'goods' ? 0.6 : 1));
}
/** Goods: cost to make one unit. Subscription: cost to serve one customer for a month. */
export function unitCost(s: GameState, d: Pick<Decisions, 'quality'>): number {
  const e = econOf(s);
  return Math.round(e.cost[d.quality] * (s.event === 'cost_spike' ? 1.15 : 1));
}
export function upfront(s: GameState, d: Decisions): number {
  const e = econOf(s);
  const hires = Math.max(0, int(d.hireOps)) + Math.max(0, int(d.hireGrowth));
  const fires = Math.max(0, -int(d.hireOps)) + Math.max(0, -int(d.hireGrowth));
  const make = e.kind === 'goods' ? d.produce * unitCost(s, d) : 0;
  return d.digital + d.sampling + make + hires * e.hireFee + fires * e.severance;
}

export function validate(s: GameState, d: Decisions): string[] {
  const sc = scenarioOf(s), e = econ(sc);
  const e2: string[] = [];
  const money = (n: number) => '₹' + n.toLocaleString('en-IN');
  if (s.status !== 'active') e2.push('The game is over.');
  if (!e.cost[d.quality]) e2.push('Pick a product tier.');
  if (!(d.price >= sc.price.min && d.price <= sc.price.max)) e2.push(`Price must be between ${money(sc.price.min)} and ${money(sc.price.max)}.`);
  if (!(d.digital >= 0 && d.sampling >= 0)) e2.push('Marketing spend cannot be negative.');
  if (!(d.produce >= 0) || !Number.isInteger(d.produce)) e2.push(`Production must be a whole number of ${sc.unit.many}.`);
  if (e.kind === 'subscription' && d.produce !== 0) e2.push('This business does not make stock.');
  const mh = e.maxHire;
  if (int(d.hireOps) < -2 || int(d.hireOps) > mh || int(d.hireGrowth) < -2 || int(d.hireGrowth) > mh) e2.push(`Hire at most ${mh} or let go at most 2 people per team.`);
  if (opsAfter(s, d) < 1) e2.push('You need at least one person in operations.');
  if (s.growth + int(d.hireGrowth) < 0) e2.push('Growth team cannot go below zero.');
  if (d.takeLoan && s.loan > 0) e2.push('You already have a loan.');
  if (e2.length) return e2;
  if (e.kind === 'goods') {
    const cap = capacity(s, d);
    if (d.produce > cap) e2.push(`Capacity this month is ${cap.toLocaleString('en-IN')} ${sc.unit.many}.`);
  }
  const avail = s.cash + (d.takeLoan ? e.loan.amount : 0);
  const cost = upfront(s, d);
  if (cost > avail) e2.push(`These choices cost ${money(cost)} upfront; you have ${money(avail)}.`);
  return e2;
}

export type RoundResult = { errors: string[]; state?: undefined; report?: undefined } | { errors?: undefined; state: GameState; report: RoundReport };

export function resolveRound(s0: GameState, d: Decisions): RoundResult {
  const errors = validate(s0, d);
  if (errors.length) return { errors };
  const sc = scenarioOf(s0), e = econ(sc);
  const s: GameState = structuredClone(s0);
  const ev = s.event;
  const uc = unitCost(s, d);
  const spend = upfront(s, d);
  const marketing = d.digital + d.sampling;
  const hiring = spend - marketing - (e.kind === 'goods' ? d.produce * uc : 0);
  if (d.takeLoan) { s.loan = e.loan.amount; s.cash += e.loan.amount; }
  s.cash -= spend;
  s.ops = opsAfter(s0, d);
  s.growth += int(d.hireGrowth);

  // Awareness: diminishing returns on spend, fades without it.
  const a0 = s.awareness;
  const eff = 1 + e.growthBoost * s.growth;
  const gain = eff * (e.k.digital * Math.sqrt(d.digital) + e.k.sampling * Math.sqrt(d.sampling)) + (ev === 'viral' ? 0.08 : 0);
  s.awareness = Math.min(e.aMax, a0 * (1 - e.decay) + gain);

  // Choice between you, two rivals and buying nothing (logit). Price counts relative to the scenario's scale.
  if (ev === 'price_war') s.cutLeft = 3;
  const cut = e.rivals[1]!.price;
  const rivals = e.rivals.map((r, i) => ({ ...r, price: i === 0 && s.cutLeft > 0 ? cut : r.price }));
  if (s.cutLeft > 0) s.cutLeft -= 1;
  const u = (q: number, p: number) => Math.exp(e.bq * q - (e.bp * p) / (100 * e.scale));
  const us = u(e.quality[d.quality], d.price);
  const them = rivals.reduce((a, r) => a + u(r.q, r.price), 0);
  const shareUs = us / (us + them + Math.exp(e.outside));
  const marketShare = us / (us + them);
  const marketMult = (ev === 'festive' ? 1.3 : 1) * (ev === 'scare' ? 0.7 : 1);
  const cap = capacity(s0, d);

  let buyers: number, demand: number, sold: number, lost: number, bulk = 0, spoiled = 0, revenue: number, cogs: number;
  let customers: number | undefined, churned: number | undefined, churnRate: number | undefined;
  if (e.kind === 'goods') {
    s.stock += d.produce;
    buyers = Math.round(e.market * marketMult * s.awareness * shareUs);
    demand = buyers * e.perBuyer;
    sold = Math.min(demand, s.stock);
    lost = demand - sold;
    s.stock -= sold;
    if (ev === 'retail') { bulk = Math.min(e.bulkMax, s.stock); s.stock -= bulk; }
    revenue = sold * d.price + Math.round(bulk * d.price * 0.7);
    cogs = (sold + bulk) * uc;
    spoiled = Math.round(s.stock * e.spoil);
    s.stock -= spoiled;
  } else {
    // Existing customers leave faster when quality is low, the price is above rivals, or the team is overstretched.
    const before = s0.customers ?? 0;
    const avgRival = rivals.reduce((a, r) => a + r.price, 0) / rivals.length;
    const pricey = Math.max(0, (d.price - avgRival) / avgRival);
    const util = before / Math.max(1, cap);
    churnRate = Math.min(0.5, Math.max(0.01,
      e.churn[d.quality] + e.churn.pricePenalty * pricey + e.churn.crowd * Math.max(0, util - 1) + (ev === 'scare' ? e.churn.scare : 0)));
    churned = Math.round(before * churnRate);
    const stay = before - churned;
    const potential = Math.max(0, e.market * marketMult - stay);
    buyers = Math.round(potential * s.awareness * shareUs * e.signupRate);
    demand = buyers;
    const newCap = ev === 'delay' ? Math.floor(Math.max(0, cap - stay) * 0.6) : Math.max(0, cap - stay);
    sold = Math.min(demand, newCap);
    lost = demand - sold;
    customers = stay + sold;
    if (ev === 'retail') bulk = Math.min(e.bulkMax, Math.max(0, cap - customers));
    revenue = customers * d.price + Math.round(bulk * d.price * 0.7);
    cogs = (customers + bulk) * uc;
    s.customers = customers;
  }

  const salaries = s.ops * e.salary.ops + s.growth * e.salary.growth;
  const interest = Math.round(s.loan * e.loan.rate);
  // Goods paid for production upfront; subscription pays serving costs as it goes.
  s.cash += revenue - salaries - e.rent - interest - (e.kind === 'subscription' ? cogs : 0);
  const profit = revenue - cogs - marketing - salaries - e.rent - interest - hiring - spoiled * uc;

  const base = {
    round: s0.round, event: ev, price: d.price, quality: d.quality, produced: e.kind === 'goods' ? d.produce : 0, unitCost: uc,
    awarenessBefore: a0, awareness: s.awareness, buyers, demand, sold, bulk, lost, spoiled,
    revenue, cogs, marketing, salaries, rent: e.rent, interest, hiring, spoilCost: spoiled * uc, profit,
    cash: s.cash, stock: s.stock, marketShare, rivalPrices: rivals.map((r) => r.price), capacity: cap, decisions: d,
    ...(e.kind === 'subscription' ? { customers, churned, churnRate } : {}),
  };
  const report: RoundReport = { ...base, causes: causes(base, sc) };
  s.cum.revenue += revenue; s.cum.profit += profit; s.cum.lost += lost; s.cum.sold += sold + bulk; s.cum.shareSum += marketShare;
  s.lastDemand = demand;
  s.history.push(report);
  if (s.cash < 0) s.status = 'bankrupt';
  else if (s0.round >= e.rounds) s.status = 'finished';
  else { s.round += 1; s.event = drawEvent(s.seed, s.round); }
  return { state: s, report };
}

/** Ranks the biggest drivers of a round's result, in plain words. */
export function causes(r: Omit<RoundReport, 'causes'>, sc: Scenario = getScenario({ id: 'coldbrew' })): Cause[] {
  const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
  const n = (x: number) => x.toLocaleString('en-IN');
  const c: Cause[] = [];
  const sub = r.customers !== undefined;
  if (sub) {
    if (r.lost > 0) c.push({ size: r.lost * r.price * 3, tone: 'bad', text: `You had no room for ${n(r.lost)} new ${sc.customerWord.many} who wanted to join, about ${inr(r.lost * r.price)} a month in fees you will never see. Hire more ${sc.staff.opsMany.toLowerCase()}.` });
    if ((r.churned ?? 0) > 0) c.push({ size: (r.churned ?? 0) * r.price * 3, tone: (r.churnRate ?? 0) > 0.06 ? 'bad' : 'good', text: `${n(r.churned ?? 0)} ${sc.customerWord.many} left (${Math.round((r.churnRate ?? 0) * 100)}% churn). ${(r.churnRate ?? 0) > 0.06 ? 'Low quality, a high price or an overstretched team all push this up.' : 'That is a healthy retention rate.'}` });
    if (r.sold > 0) c.push({ size: r.sold * r.price * 2, tone: 'good', text: `${n(r.sold)} new ${sc.customerWord.many} joined; you now have ${n(r.customers ?? 0)} paying ${inr(r.price)} a month.` });
  } else {
    if (r.lost > 0) c.push({ size: r.lost * r.price, tone: 'bad', text: `You ran out of stock and missed ${n(r.lost)} ${sc.unit.many} of demand, about ${inr(r.lost * r.price)} in sales.` });
    if (r.spoilCost > 20_000) c.push({ size: r.spoilCost, tone: 'bad', text: `${n(r.spoiled)} unsold ${sc.unit.many} were written off, costing ${inr(r.spoilCost)}.` });
  }
  const dA = r.awareness - r.awarenessBefore;
  c.push({ size: Math.abs(dA) * 600_000, tone: dA >= 0 ? 'good' : 'bad', text: `Brand awareness ${dA >= 0 ? 'rose' : 'fell'} from ${(r.awarenessBefore * 100).toFixed(0)}% to ${(r.awareness * 100).toFixed(0)}% of the market.` });
  const cheapest = Math.min(...r.rivalPrices);
  const gap = r.price - cheapest;
  if (gap > 60 * sc.scale) c.push({ size: 40_000, tone: 'bad', text: `Your price is ${inr(gap)} above the cheapest rival, which shrinks your share of buyers.` });
  if (r.marketing > 0 && r.revenue < r.marketing) c.push({ size: r.marketing - r.revenue, tone: 'bad', text: 'Marketing cost more than the month’s revenue; awareness builds slowly, so this pays back later or not at all.' });
  if (r.bulk > 0) c.push({ size: r.bulk * r.price * 0.7, tone: 'good', text: sub ? `The group deal filled ${n(r.bulk)} spare places this month.` : `The trial order took ${n(r.bulk)} ${sc.unit.many}.` });
  return c.sort((a, b) => b.size - a.size).slice(0, 4);
}

/** Company performance, 0-100. Kept separate from learning and case scores. Rupee-based, so fair across scenarios. */
export function companyScore(s: GameState): number {
  const e = econOf(s);
  const n = s.history.length || 1;
  const share = s.cum.shareSum / n;
  if (s.status === 'bankrupt') return Math.round(5 + 2 * n + 20 * share);
  const profitPts = Math.max(0, Math.min(35, 17.5 + s.cum.profit / 200_000));
  const cashPts = Math.max(0, Math.min(10, (s.cash / e.startCash) * 5));
  const sharePts = Math.min(15, share * 30);
  const servePts = s.cum.sold ? Math.max(0, 10 * (1 - s.cum.lost / (s.cum.sold + s.cum.lost))) : 0;
  return Math.min(100, Math.round(30 + profitPts + cashPts + sharePts + servePts));
}
