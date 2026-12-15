'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ANSWER_FIELDS, MAX_ATTEMPTS, type Answer } from '@/content/rubric';
import { countWords, gateAnswer } from '@/lib/ai/evaluator';
import { retryEvaluation, saveDraft, submitCase } from './actions';

const empty: Answer = { problem: '', analysis: '', recommendation: '', risks: '' };

export function CaseWorkspace({ caseId, draft, attemptsUsed, pendingId }: { caseId: string; draft: Partial<Answer> | null; attemptsUsed: number; pendingId: string | null }) {
  const router = useRouter();
  const key = `vv-draft-${caseId}`;
  const [a, setA] = useState<Answer>({ ...empty, ...(draft ?? {}) });
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState('');
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const left = MAX_ATTEMPTS - attemptsUsed;

  // A local copy survives a refresh even before the server save lands (test CASE-02).
  useEffect(() => {
    try { const local = localStorage.getItem(key); if (local) setA((cur) => ({ ...cur, ...JSON.parse(local) })); } catch { /* storage unavailable */ }
  }, [key]);

  const update = (k: keyof Answer, v: string) => {
    const next = { ...a, [k]: v };
    setA(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* ignore */ }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => { await saveDraft(caseId, next); setSaved('Draft saved'); }, 1500);
  };

  const submit = () => {
    const g = gateAnswer(a);
    if (g) { setErr(g + ' Short answers are not sent for grading.'); return; }
    setErr('');
    start(async () => {
      const r = await submitCase(caseId, a);
      if (!r.ok) setErr(r.error);
      else { try { localStorage.removeItem(key); } catch { /* ignore */ } }
      router.refresh();
    });
  };

  const retry = (id: string) => start(async () => { const r = await retryEvaluation(id); if (!r.ok) setErr(r.error); router.refresh(); });

  const total = ANSWER_FIELDS.reduce((n, f) => n + countWords(a[f.key]), 0);
  return (
    <div>
      {pendingId && !pending && (
        <div className="mb-4 rounded-xl bg-brand-soft/60 p-3">
          Your last attempt is saved but not evaluated yet. <button className="btn mt-2" onClick={() => retry(pendingId)}>Evaluate now</button>
        </div>
      )}
      {ANSWER_FIELDS.map((f) => (
        <div key={f.key} className="mb-4">
          <label htmlFor={`f-${f.key}`} className="label">{f.label}</label>
          <p className="mb-1 text-xs text-mute">{f.hint}</p>
          <textarea id={`f-${f.key}`} value={a[f.key]} disabled={left <= 0 || pending} onChange={(e) => update(f.key, e.target.value)} className="field min-h-32 leading-relaxed" />
          <p className="text-right text-xs text-mute">{countWords(a[f.key])} words</p>
        </div>
      ))}
      <p aria-live="polite" className="min-h-5 text-sm font-semibold text-red-700">{err}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn" onClick={submit} disabled={left <= 0 || pending}>
          {pending ? 'Evaluating against the rubric… (15–40 s)' : left > 0 ? 'Submit for evaluation' : 'No attempts left'}
        </button>
        <span className="text-xs text-mute">{total} words · {left} attempt{left === 1 ? '' : 's'} left · {saved || 'drafts save as you type'}. {attemptsUsed === 0 ? 'Your first attempt sets your skill score.' : 'Later attempts give feedback only.'}</span>
      </div>
    </div>
  );
}
