'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { companyScore, newGame, resolveRound, scenarioOf, type Decisions, type GameState } from '@/lib/sim/engine';
import { getScenario, SCENARIO_IDS, seasonScenario, type ScenarioRef } from '@/lib/sim/scenarios';
import { requireUser } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { serverEnv } from '@/lib/env.server';
import { aiAllowed, llm, logAiCall } from '@/lib/ai/guard';
import { awardXp, refreshAchievements } from '@/lib/progress';
import { seasonId, seasonSeed, XP } from '@/lib/scoring';
import { pct } from '@/lib/format';

const plain = (max: number, min = 1) => z.string().transform((v) => v.replace(/[\u0000-\u001f<>]/g, '').trim()).pipe(z.string().min(min).max(max));
const customSchema = z.object({
  product: plain(40, 2), unitOne: plain(20), unitMany: plain(20),
  kind: z.enum(['goods', 'subscription']), price: z.coerce.number().int().min(35).max(35_000),
});

/** Founds a company for the chosen business. Season runs always use the week's featured scenario so the board is fair. */
export async function foundCompany(form: FormData) {
  const mode = z.enum(['season', 'free']).catch('free').parse(form.get('mode'));
  const season = mode === 'season' ? seasonId() : null;
  const seed = season ? seasonSeed(season) : Math.floor(Math.random() * 1_000_000) + 1;
  let scenario: ScenarioRef;
  if (season) scenario = { id: seasonScenario(seed).id };
  else {
    const id = z.enum(['custom', ...SCENARIO_IDS] as [string, ...string[]]).catch('coldbrew').parse(form.get('scenario'));
    if (id === 'custom') {
      const c = customSchema.safeParse({ product: form.get('product') ?? '', unitOne: form.get('unitOne') ?? '', unitMany: form.get('unitMany') ?? '', kind: form.get('kind'), price: form.get('price') });
      if (!c.success) return { error: 'Describe your product: a name (2–40 characters), what you sell one of, and a typical price between ₹35 and ₹35,000.' };
      scenario = { id, custom: c.data };
    } else scenario = { id };
  }
  const sc = getScenario(scenario);
  const name = z.string().trim().min(1).max(28).catch(sc.defaultCompany.slice(0, 28)).parse(form.get('name'));
  const { user } = await requireUser();
  const admin = supabaseAdmin();
  const { data, error } = await admin.from('sim_companies')
    .insert({ user_id: user.id, name, mode, season, seed, state: newGame(name, seed, scenario) }).select('id').single();
  if (error) {
    return { error: error.code === '23505' ? (season ? 'You have already played this week’s season. Try free play, or come back next week.' : 'You already have a company running.') : 'Could not create the company.' };
  }
  await awardXp(admin, user.id, 'found', data.id, XP.found);
  revalidatePath('/world');
  return { ok: true };
}

const decisionSchema = z.object({
  price: z.number().int(), quality: z.enum(['basic', 'premium']), digital: z.number().int(), sampling: z.number().int(),
  produce: z.number().int(), hireOps: z.number().int(), hireGrowth: z.number().int(), takeLoan: z.boolean().optional(),
});

/** Server-authoritative turn: state is read from the database, never from the browser (test SIM-08). */
export async function endMonth(companyId: string, decisions: Decisions) {
  const d = decisionSchema.safeParse(decisions);
  if (!d.success) return { errors: ['Some choices are not valid numbers.'] };
  const { user } = await requireUser();
  const admin = supabaseAdmin();
  const { data: co } = await admin.from('sim_companies').select('*').eq('id', z.uuid().parse(companyId)).eq('user_id', user.id).eq('status', 'active').single();
  if (!co) return { errors: ['This company is not active.'] };
  const state = co.state as GameState;
  const out = resolveRound(state, d.data);
  if (out.errors) return { errors: out.errors };
  // Unique (company_id, round_no) makes a double-submitted turn fail safely (test SIM-07).
  const { error } = await admin.from('sim_rounds').insert({ company_id: co.id, user_id: user.id, round_no: out.report.round, decisions: d.data, report: out.report });
  if (error) return { errors: ['This month was already played. Refresh the page.'] };
  const done = out.state.status !== 'active';
  await admin.from('sim_companies').update({
    state: out.state, status: out.state.status, score: done ? companyScore(out.state) : null, updated_at: new Date().toISOString(),
  }).eq('id', co.id);
  await awardXp(admin, user.id, 'round', `${co.id}:${out.report.round}`, XP.round);
  if (out.state.status === 'finished') await awardXp(admin, user.id, 'finish', co.id, XP.finish);
  const earned = await refreshAchievements(admin, user.id);
  revalidatePath('/world');
  return { state: out.state, report: out.report, earned };
}

export async function archiveCompany(companyId: string) {
  const { user } = await requireUser();
  await supabaseAdmin().from('sim_companies').update({ status: 'archived', updated_at: new Date().toISOString() })
    .eq('id', z.uuid().parse(companyId)).eq('user_id', user.id).eq('status', 'active');
  revalidatePath('/world');
}

export async function askAdvisor(companyId: string): Promise<{ text?: string; error?: string }> {
  const { user } = await requireUser();
  const admin = supabaseAdmin();
  const { data: co } = await admin.from('sim_companies').select('state').eq('id', z.uuid().parse(companyId)).eq('user_id', user.id).single();
  const g = co?.state as GameState | undefined;
  const r = g?.history.at(-1);
  if (!g || !r) return { error: 'Play a month first.' };
  const sc = scenarioOf(g);
  const call = llm();
  if (!call) return { error: 'The AI advisor is not configured yet. The causes list is calculated by the engine.' };
  if (!(await aiAllowed(admin, user.id))) return { error: 'You have reached today’s AI limit.' };
  const facts = {
    business: sc.title, unit: sc.unit.one, model: sc.kind, month: r.round, event: r.event ? sc.events[r.event].title : 'none',
    price: r.price, rivalPrices: r.rivalPrices, tier: sc.tiers[r.quality].label,
    ...(sc.kind === 'goods'
      ? { produced: r.produced, demand: r.demand, sold: r.sold, lostSales: r.lost, writtenOff: r.spoiled }
      : { wantedToJoin: r.demand, joined: r.sold, turnedAwayNoRoom: r.lost, left: r.churned, churnRate: pct(r.churnRate ?? 0), customersNow: r.customers, capacity: r.capacity }),
    awarenessBefore: pct(r.awarenessBefore), awarenessAfter: pct(r.awareness), marketShare: pct(r.marketShare),
    revenue: r.revenue, profit: r.profit, cashEnd: r.cash, marketing: r.marketing, stockLeft: r.stock,
  };
  const model = serverEnv().ADVISOR_MODEL;
  try {
    const res = await call({
      model, maxTokens: 400,
      system: `You advise a student playing a business simulation as founder of ${sc.advisorRole}. Use only the numbers given; never invent a figure. Do not tell them exactly what to choose.`,
      prompt: `Explain last month's result in 3-4 short plain-English sentences, quoting figures exactly as given (rupees as ₹ with Indian digit grouping). Then ask one question that helps them plan next month.\nFACTS: ${JSON.stringify(facts)}`,
    });
    await logAiCall(admin, { user_id: user.id, purpose: 'advisor', model, input_tokens: res.inputTokens, output_tokens: res.outputTokens, latency_ms: res.latencyMs, ok: true });
    return { text: res.text.trim() };
  } catch {
    await logAiCall(admin, { user_id: user.id, purpose: 'advisor', model, input_tokens: 0, output_tokens: 0, latency_ms: 0, ok: false });
    return { error: 'Your advisor could not answer just now.' };
  }
}
