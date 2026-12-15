'use client';

import { useState, useTransition } from 'react';
import type { Resource } from '@/content/types';
import { submitQuiz, toggleResource } from './actions';
import { DOMAIN_META } from '@/content/domains';

type PublicResource = Omit<Resource, 'quiz'> & { quiz: { q: string; options: string[] }[] };
type QuizResult = Awaited<ReturnType<typeof submitQuiz>> | { readonly error: string };

export function AcademyClient({ resources, done, best }: { resources: PublicResource[]; done: string[]; best: Record<string, { correct: number; total: number }> }) {
  const [doneSet, setDone] = useState(new Set(done));
  const [quiz, setQuiz] = useState<PublicResource | null>(null);
  const [err, setErr] = useState<{ id: string; text: string } | null>(null);
  const [, start] = useTransition();
  const flip = (id: string, next: boolean) => setDone((s) => { const n = new Set(s); if (next) n.add(id); else n.delete(id); return n; });
  if (!resources.length) return <p className="mt-4 rounded-xl bg-brand-soft/50 p-4">No courses in this domain yet.</p>;
  return (
    <>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {resources.map((r) => {
          const isDone = doneSet.has(r.id), b = best[r.id];
          const passed = !!b && b.correct * 3 >= b.total * 2;
          return (
            <article key={r.id} className={`card flex flex-col gap-2 transition hover:shadow-md ${passed ? 'border-green-600' : isDone ? 'border-brand' : ''}`}>
              <div className="flex flex-wrap gap-1.5">
                <span className="tag">{DOMAIN_META[r.domain].icon} {r.domain}</span>
                <span className={`tag ${r.cost === 'free' ? 'lvl-Easy' : 'lvl-Medium'}`}>{r.cost === 'free' ? 'Free' : 'Free to audit · certificate paid'}</span>
                {passed ? <span className="tag bg-green-600 text-white">Quiz passed</span> : isDone ? <span className="tag bg-brand text-white">Studied</span> : null}
              </div>
              <h3 className="font-display text-lg font-bold">
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">{r.title}</a>
              </h3>
              <p className="text-sm text-mute">{r.provider} · {r.format} · about {r.hours} h · {r.quiz.length}-question check</p>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="btn-ghost w-fit">Open the course ↗</a>
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <button className={isDone ? 'btn-ghost' : 'btn'} onClick={() => {
                  const next = !isDone;
                  flip(r.id, next); setErr(null);
                  start(async () => {
                    const res = await toggleResource(r.id, next).catch(() => ({ error: 'Could not save. Check your connection.' }));
                    if ('error' in res && res.error) { flip(r.id, !next); setErr({ id: r.id, text: res.error }); }
                  });
                }}>{isDone ? 'Done ✓ (undo)' : 'Mark as done'}</button>
                <button className="btn-ghost" onClick={() => setQuiz(r)}>{b ? `Quiz: best ${b.correct}/${b.total}` : 'Take the quiz'}</button>
              </div>
              {err?.id === r.id && <p role="alert" className="text-sm font-semibold text-red-700">{err.text}</p>}
            </article>
          );
        })}
      </div>
      {quiz && <QuizDialog r={quiz} onClose={() => setQuiz(null)} />}
    </>
  );
}

function QuizDialog({ r, onClose }: { r: PublicResource; onClose: () => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(r.quiz.map(() => null));
  const [res, setRes] = useState<QuizResult | null>(null);
  const [pending, start] = useTransition();
  const ready = answers.every((a) => a !== null);
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="quiz-title" className="max-h-[90vh] w-full max-w-xl overflow-auto rounded-2xl bg-white p-6">
        <h2 id="quiz-title" className="h2">{r.title}</h2>
        <p className="text-sm text-mute">{r.quiz.length} questions · pass with {Math.ceil((r.quiz.length * 2) / 3)} or more</p>
        {r.quiz.map((q, i) => {
          const fb = res && 'results' in res && res.results ? res.results[i] : null;
          return (
            <fieldset key={i} className="mt-4">
              <legend className="font-semibold">{i + 1}. {q.q}</legend>
              {q.options.map((o, j) => (
                <label key={j} className={`mt-2 flex cursor-pointer gap-2 rounded-lg border p-2 ${fb ? (j === fb.answer ? 'border-green-600 bg-green-50' : j === fb.chosen ? 'border-red-600 bg-red-50' : 'border-slate-200') : 'border-slate-200'}`}>
                  <input type="radio" name={`q${i}`} disabled={!!res} checked={answers[i] === j} onChange={() => setAnswers((a) => a.map((x, k) => (k === i ? j : x)))} />{o}
                </label>
              ))}
              {fb && <p className="mt-1 text-sm text-mute">{fb.why}</p>}
            </fieldset>
          );
        })}
        <p aria-live="polite" className="mt-4 font-semibold">
          {res && ('error' in res ? <span className="text-red-700">{res.error}</span> : <span className={res.passed ? 'text-green-700' : 'text-red-700'}>{res.correct} of {res.total} correct. {res.passed ? 'Passed.' : 'Review the course and try again.'}</span>)}
        </p>
        <div className="mt-3 flex gap-2">
          {!res || 'error' in res
            ? <button className="btn" disabled={!ready || pending} onClick={() => start(async () => setRes(await submitQuiz(r.id, answers as number[]).catch(() => ({ error: 'Could not check your answers. Try again.' }))))}>{pending ? 'Checking…' : 'Check answers'}</button>
            : <button className="btn" onClick={() => { setRes(null); setAnswers(r.quiz.map(() => null)); }}>Try again</button>}
          <button className="btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
