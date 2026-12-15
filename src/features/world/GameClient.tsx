'use client';

import { useMemo, useState, useTransition } from 'react';
import { WorldScene, type Room } from '@/components/WorldScene';
import { CashChart } from '@/components/CashChart';
import { capacity, companyScore, econOf, scenarioOf, suggestedDecisions, upfront, validate, type Decisions, type GameState, type RoundReport } from '@/lib/sim/engine';
import type { Scenario } from '@/lib/sim/scenarios';
import { inr, lakh, pct } from '@/lib/format';
import { archiveCompany, askAdvisor, endMonth } from './actions';

interface Company { id: string; name: string; mode: 'season' | 'free'; season: string | null; state: GameState }

const TABS: [Room, string][] = [['product', 'Product'], ['marketing', 'Marketing'], ['finance', 'Finance'], ['ops', 'Operations'], ['people', 'People']];

function defaults(g: GameState): Decisions {
  const last = g.history.at(-1)?.decisions;
  return last ? { ...last, hireOps: 0, hireGrowth: 0, takeLoan: false } : suggestedDecisions(g);
}

function Num({ id, label, value, min, max, step, onChange, hint }: { id: string; label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; hint?: string }) {
  return (
    <div className="mb-4 grid grid-cols-[minmax(0,1fr)_120px] items-end gap-3">
      <div>
        <label htmlFor={id} className="label">{label}</label>
        <input id={id} type="range" min={min} max={max} step={step} value={Math.min(Math.max(value, min), max)} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-accent" />
        {hint && <p className="text-xs text-mute">{hint}</p>}
      </div>
      <input aria-label={`${label} value`} type="number" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="field" />
    </div>
  );
}

/** Goals give each run a target beyond "don't go bust". Computed from the history, so they can't be faked. */
function goals(g: GameState, sc: Scenario) {
  const e = econOf(g), h = g.history;
  const bigMonth = Math.round((sc.kind === 'goods' ? 4000 : 3000) / e.scale / 10) * 10 || 1;
  const best = sc.kind === 'goods' ? Math.max(0, ...h.map((r) => r.sold + r.bulk)) : Math.max(g.customers ?? 0, ...h.map((r) => r.customers ?? 0));
  return [
    { label: 'Make a profit in any month', done: h.some((r) => r.profit > 0), progress: h.length ? `best ${lakh(Math.max(...h.map((r) => r.profit)))}` : '' },
    { label: sc.kind === 'goods' ? `Sell ${bigMonth.toLocaleString('en-IN')} ${sc.unit.many} in one month` : `Reach ${bigMonth.toLocaleString('en-IN')} paying ${sc.customerWord.many}`, done: best >= bigMonth, progress: `${best.toLocaleString('en-IN')} so far` },
    { label: 'Reach 40% brand awareness', done: g.awareness >= 0.4 || h.some((r) => r.awareness >= 0.4), progress: pct(g.awareness) },
    { label: 'Finish all 12 months', done: g.status === 'finished', progress: `${h.length} of 12` },
  ];
}

export function GameClient({ company }: { company: Company }) {
  const [g, setG] = useState<GameState>(company.state);
  const [d, setD] = useState<Decisions>(() => defaults(company.state));
  const [tab, setTab] = useState<Room>('product');
  const [serverErr, setServerErr] = useState<string[]>([]);
  const [advice, setAdvice] = useState<string>('');
  const [pending, start] = useTransition();
  const [advising, startAdvice] = useTransition();
  const [flash, setFlash] = useState<string>('');

  const sc = scenarioOf(g), e = econOf(g);
  const sub = sc.kind === 'subscription';
  const set = <K extends keyof Decisions>(k: K, v: Decisions[K]) => setD((p) => ({ ...p, [k]: v }));
  const errors = useMemo(() => (g.status === 'active' ? validate(g, d) : []), [g, d]);
  const cost = g.status === 'active' ? upfront(g, d) : 0;
  const avail = g.cash + (d.takeLoan ? e.loan.amount : 0);
  const last: RoundReport | undefined = g.history.at(-1);
  const prev = g.history.at(-2);
  const over = g.status !== 'active';
  const ev = g.event ? sc.events[g.event] : null;
  const cap = capacity(g, d);
  const rivalNow = e.rivals.map((r, i) => (i === 0 && (g.cutLeft > 0 || g.event === 'price_war') ? e.rivals[1]!.price : r.price));
  const salaryOps = e.salary.ops.toLocaleString('en-IN'), salaryGrowth = e.salary.growth.toLocaleString('en-IN');

  const play = () => start(async () => {
    setServerErr([]);
    const res = await endMonth(company.id, d);
    if ('errors' in res && res.errors) { setServerErr(res.errors); return; }
    if ('state' in res && res.state) {
      setG(res.state); setD(defaults(res.state)); setAdvice('');
      setFlash(`Month ${res.report.round}: ${res.report.profit >= 0 ? 'profit' : 'loss'} of ${inr(Math.abs(res.report.profit))}${res.earned?.length ? ' · achievement unlocked' : ''}`);
      setTimeout(() => setFlash(''), 3500);
    }
  });

  const kpi = (label: string, value: string, delta?: { up: boolean; text: string }) => (
    <div className="anim-rise rounded-xl bg-brand-soft/50 p-3">
      <span className="block text-xs text-mute">{label}</span>
      <b className="block font-display text-xl">{value}</b>
      {delta && <small className={delta.up ? 'text-green-700' : 'text-red-700'}>{delta.up ? '▲' : '▼'} {delta.text}</small>}
    </div>
  );
  const delta = (a: number, b: number | undefined, f: (n: number) => string) => (b === undefined ? undefined : { up: a >= b, text: f(Math.abs(a - b)) });
  const num = (n: number) => n.toLocaleString('en-IN');

  return (
    <div className="page">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-accent">{sc.icon} {sc.title}</p>
          <h1 className="h1">{g.name}</h1>
          <p className="muted">
            {over ? (g.status === 'bankrupt' ? `Out of cash in month ${g.history.length}` : 'Year complete') : `Month ${g.round} of 12`} ·{' '}
            {company.mode === 'season' ? `Weekly season ${company.season} · ranked` : 'Free play · not ranked'}
          </p>
        </div>
        {!over && (
          <form action={async () => { if (confirm('Close this company? ' + (company.mode === 'season' ? 'You cannot replay this week’s season.' : ''))) await archiveCompany(company.id); }}>
            <button className="btn-ghost">Close company</button>
          </form>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <WorldScene state={g} active={over ? null : tab} onRoom={setTab} interactive={!over} />
          {!over && <p className="mt-1 text-xs text-mute">Tip: click a room in your headquarters to open that department.</p>}
          <div key={g.history.length} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {kpi('Cash', lakh(g.cash), last ? delta(g.cash, prev ? prev.cash : e.startCash, lakh) : undefined)}
            {kpi('Revenue last month', last ? lakh(last.revenue) : '–', last && prev ? delta(last.revenue, prev.revenue, lakh) : undefined)}
            {kpi('Profit last month', last ? lakh(last.profit) : '–')}
            {sub
              ? kpi(`Paying ${sc.customerWord.many}`, num(g.customers ?? 0), last ? delta(g.customers ?? 0, prev?.customers ?? e.start.customers, num) : undefined)
              : kpi(`${sc.customerWord.many[0]!.toUpperCase()}${sc.customerWord.many.slice(1)} last month`, last ? num(last.buyers) : '–', last && prev ? delta(last.buyers, prev.buyers, num) : undefined)}
            {sub ? kpi('Churn last month', last?.churnRate !== undefined ? pct(last.churnRate) : '–') : kpi('Market share', last ? pct(last.marketShare) : '–')}
            {kpi('Brand awareness', pct(g.awareness))}
          </div>
          {g.history.length > 0 && (
            <section className="mt-6">
              <h2 className="h2 text-xl">Cash and revenue by month</h2>
              <CashChart history={g.history} startCash={e.startCash} />
            </section>
          )}
          <section className="mt-6 card">
            <h2 className="font-display text-lg font-bold">Goals for this run</h2>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {goals(g, sc).map((x) => (
                <li key={x.label} className={`flex gap-2 rounded-lg p-2 text-sm ${x.done ? 'bg-green-50' : 'bg-slate-50'}`}>
                  <span aria-hidden="true">{x.done ? '✅' : '⬜'}</span>
                  <span><b>{x.label}</b><span className="block text-xs text-mute">{x.done ? 'Done' : x.progress}</span></span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="min-w-0">
          {over ? (
            <EndReport g={g} sc={sc} />
          ) : (
            <>
              <div className={`mb-4 rounded-xl border-l-4 p-3 ${ev ? 'border-accent bg-orange-50' : 'border-slate-200 bg-slate-50'}`}>
                <b>This month:</b> {ev ? <><b>{ev.title}.</b> {ev.text}</> : 'a quiet market. No surprises.'}
              </div>
              <div className="card">
                <div role="tablist" className="mb-4 flex flex-wrap gap-2">
                  {TABS.map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${tab === id ? 'bg-brand text-white' : 'bg-slate-100'}`}>{l}</button>)}
                </div>
                {tab === 'product' && (
                  <fieldset>
                    <legend className="label">What you offer</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {(['basic', 'premium'] as const).map((k) => (
                        <label key={k} className={`cursor-pointer rounded-lg border p-3 ${d.quality === k ? 'border-brand bg-brand-soft/50' : 'border-slate-200'}`}>
                          <input type="radio" name="quality" className="mr-2" checked={d.quality === k} onChange={() => set('quality', k)} />
                          <b>{sc.tiers[k].label}</b><br /><span className="text-xs text-mute">{sc.tiers[k].note} · {inr(e.cost[k])} per {sub ? `${sc.unit.one} a month to serve` : `${sc.unit.one} to make`}</span>
                        </label>
                      ))}
                    </div>
                    <p className="mt-3 text-sm text-mute">{sub ? `A better offer wins more sign-ups at the same price and makes ${sc.customerWord.many} stay longer, but costs more to deliver every month.` : `A better product wins more buyers at the same price but costs more per ${sc.unit.one}.`}</p>
                  </fieldset>
                )}
                {tab === 'marketing' && <>
                  <Num id="digital" label={`${sc.channels.digital} (₹)`} value={d.digital} min={0} max={400000} step={10000} onChange={(v) => set('digital', v)} />
                  <Num id="sampling" label={`${sc.channels.sampling} (₹)`} value={d.sampling} min={0} max={300000} step={10000} onChange={(v) => set('sampling', v)} />
                  <p className="text-sm text-mute">Awareness fades by a quarter each month without spend, and each extra rupee buys a little less than the last. Your {g.growth} {g.growth === 1 ? sc.staff.growth : sc.staff.growthMany.toLowerCase()} make every rupee {Math.round(e.growthBoost * g.growth * 100)}% more effective.</p>
                </>}
                {tab === 'finance' && <>
                  <Num id="price" label={`Price per ${sc.unit.one}${sub ? ' per month' : ''} (₹)`} value={d.price} min={sc.price.min} max={sc.price.max} step={sc.price.step} onChange={(v) => set('price', v)}
                    hint={`Rivals: ${sc.rivals.map((r, i) => `${r} ₹${num(rivalNow[i]!)}`).join(' · ')}${sub ? ' · pricing well above rivals makes customers leave' : ''}`} />
                  <label className="mt-2 flex items-center gap-2">
                    <input type="checkbox" disabled={g.loan > 0} checked={!!d.takeLoan} onChange={(ev2) => set('takeLoan', ev2.target.checked)} />
                    {g.loan ? `Loan of ${lakh(g.loan)} taken · interest ${inr(g.loan * e.loan.rate)} a month` : `Take a ${lakh(e.loan.amount)} bank loan at 1.5% a month`}
                  </label>
                  <p className="mt-3 text-sm text-mute">Fixed costs every month: rent {inr(e.rent)}, salaries {inr(g.ops * e.salary.ops + g.growth * e.salary.growth)}.</p>
                </>}
                {tab === 'ops' && (sub ? <>
                  <p className="mb-3 text-sm">You serve <b>{num(g.customers ?? 0)}</b> of <b>{num(cap)}</b> {sc.unit.many} you have room for.{last ? <> Last month {num(last.demand)} wanted to join and {num(last.lost)} were turned away.</> : null}</p>
                  <Num id="hireOps" label={`${sc.staff.opsMany}: now ${g.ops}${g.event === 'quit' ? ', one leaving' : ''}`} value={d.hireOps} min={-2} max={e.maxHire} step={1} onChange={(v) => set('hireOps', v)} hint={`Each ${sc.staff.ops} ${sc.staff.opsNote} (${num(e.capPerOps)} places) · ₹${salaryOps} a month`} />
                  <p className="text-sm text-mute">With no room, new {sc.customerWord.many} go elsewhere. With more {sc.unit.many} than places, service suffers and more of them leave.</p>
                </> : <>
                  <Num id="produce" label={`${sc.unit.many[0]!.toUpperCase()}${sc.unit.many.slice(1)} to make this month`} value={d.produce} min={0} max={cap} step={e.produceStep} onChange={(v) => set('produce', v)} />
                  <p className="text-sm text-mute">Capacity {num(cap)} · in stock {num(g.stock)} · last month’s demand {g.lastDemand ? num(g.lastDemand) : 'not known yet'}. Unsold stock loses 12% each month (expiry, damage or going out of fashion).</p>
                </>)}
                {tab === 'people' && <>
                  {!sub && <Num id="hireOps" label={`${sc.staff.opsMany}: now ${g.ops}${g.event === 'quit' ? ', one leaving' : ''}`} value={d.hireOps} min={-2} max={e.maxHire} step={1} onChange={(v) => set('hireOps', v)} hint={`Each ${sc.staff.ops} ${sc.staff.opsNote}, adding ${num(e.capPerOps)} ${sc.unit.many} of capacity · ₹${salaryOps} a month`} />}
                  <Num id="hireGrowth" label={`${sc.staff.growthMany}: now ${g.growth}`} value={d.hireGrowth} min={-2} max={e.maxHire} step={1} onChange={(v) => set('hireGrowth', v)} hint={`₹${salaryGrowth} a month each · each makes marketing ${Math.round(e.growthBoost * 100)}% more effective`} />
                  {sub && <p className="mb-3 text-sm text-mute">Hire {sc.staff.opsMany.toLowerCase()} in the Operations tab.</p>}
                  <p className="text-sm text-mute">Hiring costs {inr(e.hireFee)} per person; letting someone go costs {inr(e.severance)} severance.</p>
                </>}
                <div className="my-3 flex flex-wrap justify-between gap-2 rounded-lg bg-slate-50 p-3 font-semibold">
                  <span>Spend now: {inr(cost)}</span>
                  <span className={cost > avail ? 'text-red-700' : ''}>Cash available: {inr(avail)}</span>
                </div>
                <p aria-live="polite" className="min-h-5 text-sm font-semibold text-red-700">{[...errors, ...serverErr].join(' ')}</p>
                <button onClick={play} disabled={pending || errors.length > 0} className="btn-accent mt-2 w-full">{pending ? 'Running the month…' : `End month ${g.round}`}</button>
              </div>
              <details className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
                <summary className="cursor-pointer font-semibold">How this business works</summary>
                {sub ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    <li>{sc.customerWord.many[0]!.toUpperCase() + sc.customerWord.many.slice(1)} pay {inr(d.price)} every month until they leave. Revenue builds up month by month.</li>
                    <li>Marketing raises awareness; awareness, price and quality decide how many sign up.</li>
                    <li>You can only take as many as your {sc.staff.opsMany.toLowerCase()} can serve. Hire ahead of demand.</li>
                    <li>Low quality, a high price or an overstretched team make more of them leave (churn).</li>
                    <li>Expect losses at first: subscription businesses earn back their costs over time.</li>
                  </ul>
                ) : (
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    <li>You pay to make {sc.unit.many} up front, then sell what customers want this month.</li>
                    <li>Make too few and you miss sales; make too many and unsold stock is written off.</li>
                    <li>Marketing raises awareness; awareness, price and quality decide how many buy.</li>
                    <li>Watch last month’s demand to plan how much to make next.</li>
                  </ul>
                )}
              </details>
            </>
          )}

          {last && (
            <section className="mt-6">
              <h2 className="h2 text-xl">What happened in month {last.round}</h2>
              <ul className="mt-2 divide-y divide-slate-200">
                {last.causes.map((c, i) => <li key={i} className="flex gap-3 py-2"><span className={`mt-2 h-2.5 w-2.5 flex-none rounded-full ${c.tone === 'good' ? 'bg-green-600' : 'bg-red-600'}`} />{c.text}</li>)}
              </ul>
              <details className="mt-2">
                <summary className="cursor-pointer font-semibold">Month {last.round} profit and loss</summary>
                <table className="mt-2 w-full text-sm">
                  <tbody>
                    {([['Revenue', last.revenue], [sub ? `Cost of serving ${sc.customerWord.many}` : `Cost of ${sc.unit.many} sold`, -last.cogs], ['Marketing', -last.marketing], ['Salaries', -last.salaries], ['Rent', -last.rent], ['Hiring and severance', -last.hiring], ...(sub ? [] : [['Written-off stock', -last.spoilCost]]), ['Loan interest', -last.interest], ['Profit', last.profit]] as [string, number][]).map(([a, b]) => (
                      <tr key={a} className="border-b border-slate-100"><td className="py-1.5">{a}</td><td className="py-1.5 text-right">{inr(b)}</td></tr>
                    ))}
                  </tbody>
                </table>
                {!sub && <p className="mt-1 text-xs text-mute">Profit counts only {sc.unit.many} sold; cash also pays for stock still on the shelf.</p>}
              </details>
              <button className="btn-ghost mt-3" disabled={advising} onClick={() => startAdvice(async () => { const r = await askAdvisor(company.id); setAdvice(r.text ?? r.error ?? ''); })}>
                {advising ? 'Your advisor is reading the numbers…' : 'Ask your AI advisor why'}
              </button>
              {advice && <p className="mt-3 whitespace-pre-line rounded-xl bg-brand-soft/50 p-3">{advice}</p>}
            </section>
          )}
        </div>
      </div>
      {flash && <div role="status" className="fixed bottom-4 right-4 z-30 rounded-xl bg-ink px-4 py-3 font-semibold text-white shadow-lg">{flash}</div>}
    </div>
  );
}

function EndReport({ g, sc }: { g: GameState; sc: Scenario }) {
  const h = g.history, score = companyScore(g);
  const sub = sc.kind === 'subscription';
  const stockouts = h.filter((r) => r.lost > 0).length;
  const spoilt = h.reduce((a, r) => a + r.spoilCost, 0);
  const avgPrice = h.reduce((a, r) => a + r.price, 0) / (h.length || 1);
  const churnAvg = h.reduce((a, r) => a + (r.churnRate ?? 0), 0) / (h.length || 1);
  const notes: string[] = [];
  if (stockouts) notes.push(sub
    ? `Turned away new ${sc.customerWord.many} in ${stockouts} of ${h.length} months (${g.cum.lost.toLocaleString('en-IN')} in all) because you had no room.`
    : `Ran out of stock in ${stockouts} of ${h.length} months, missing ${g.cum.lost.toLocaleString('en-IN')} ${sc.unit.many} of demand.`);
  if (!sub && spoilt > 50_000) notes.push(`Wrote off ${inr(spoilt)} of unsold stock.`);
  if (sub) notes.push(`Average monthly churn ${pct(churnAvg)}; finished with ${(g.customers ?? 0).toLocaleString('en-IN')} paying ${sc.customerWord.many}.`);
  notes.push(`Average price ${inr(avgPrice)} against rivals at ${inr(Math.min(...(h[0]?.rivalPrices ?? [0])))}–${inr(Math.max(...(h[0]?.rivalPrices ?? [0])))}.`);
  if (g.loan) notes.push(`Borrowed ${lakh(g.loan)}.`);
  return (
    <div className="card border-accent">
      <span className="text-xs text-mute">Company performance · separate from your learning and case scores</span>
      <p className="font-display text-6xl font-bold text-brand">{score}<span className="text-2xl">/100</span></p>
      <p><b>{g.status === 'bankrupt' ? 'The company ran out of cash.' : 'You made it through the year.'}</b> Revenue {lakh(g.cum.revenue)}, total profit {lakh(g.cum.profit)}, average market share {pct(g.cum.shareSum / (h.length || 1))}.</p>
      <h3 className="mt-3 font-display text-lg font-bold">Decision review</h3>
      <ul className="list-disc pl-5">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
      <a href="/world" className="btn mt-4">Start a new company</a>
    </div>
  );
}
