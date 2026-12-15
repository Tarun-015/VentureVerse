'use client';

import { useState, useTransition } from 'react';
import { CRITERIA } from '@/content/rubric';
import { disputeEvaluation } from './actions';

export interface EvalView {
  id: string; attempt: number; overall: number; next_step: string; flag: string; dropped_quotes: number;
  criteria: { key: string; score: number; evidence: string[]; rationale: string }[]; strengths: string[]; weaknesses: string[];
}

export function EvaluationCard({ e }: { e: EvalView }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [pending, start] = useTransition();
  return (
    <article className="card anim-rise">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="text-xs text-mute">Attempt {e.attempt} · {e.attempt === 1 ? 'counts toward your skill profile' : 'feedback only'}</span>
          <p className="font-display text-6xl font-bold leading-none text-brand">{Number(e.overall).toFixed(1)}<span className="text-2xl">/5</span></p>
        </div>
        <span className="text-xs text-mute">Weighted average computed by the app from the rubric scores</span>
      </div>
      <h3 className="mt-4 font-display text-lg font-bold">Start here</h3>
      <p>{e.next_step}</p>
      <div className="mt-3 divide-y divide-slate-200">
        {e.criteria.map((c) => (
          <div key={c.key} className="py-2">
            <div className="grid grid-cols-[minmax(110px,180px)_minmax(0,1fr)_32px] items-center gap-3">
              <span className="text-sm font-semibold">{CRITERIA.find((k) => k.key === c.key)?.label ?? c.key}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-slate-100"><i className="block h-full bg-brand" style={{ width: `${c.score * 20}%` }} /></span>
              <span className="text-right font-display text-lg font-bold">{c.score}</span>
            </div>
            <p className="mt-1 text-sm text-mute">{c.rationale} {c.evidence.map((q, i) => <span key={i}><q className="italic text-ink">{q}</q>{" "}</span>)}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div><h3 className="font-display font-bold">Strengths</h3><ul className="list-disc pl-5 text-sm">{e.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
        <div><h3 className="font-display font-bold">Gaps</h3><ul className="list-disc pl-5 text-sm">{e.weaknesses.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
      </div>
      {e.dropped_quotes > 0 && <p className="mt-2 text-xs text-mute">{e.dropped_quotes} quoted phrase(s) did not appear in your answer and were removed.</p>}
      {e.flag && <p className="mt-2 text-xs text-mute">Evaluator note: {e.flag}</p>}
      <div className="mt-4">
        {!open ? <button className="text-sm font-semibold text-brand underline" onClick={() => setOpen(true)}>Think this score is wrong?</button> : (
          <form className="grid gap-2" action={(f) => start(async () => { const r = await disputeEvaluation(e.id, String(f.get('reason') ?? '')); setMsg(r.error ?? 'Thanks. A reviewer will look at it.'); })}>
            <label htmlFor={`d-${e.id}`} className="label">Tell us what the evaluator missed</label>
            <textarea id={`d-${e.id}`} name="reason" className="field min-h-20" maxLength={1000} />
            <button className="btn-ghost w-fit" disabled={pending}>Send for review</button>
            <p aria-live="polite" className="text-sm font-semibold">{msg}</p>
          </form>
        )}
      </div>
    </article>
  );
}
