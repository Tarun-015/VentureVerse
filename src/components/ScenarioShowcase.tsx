'use client';

import { useEffect, useState } from 'react';
import { SCENARIOS } from '@/lib/sim/scenarios';
import { WorldScene } from './WorldScene';

/** Cycles the animated headquarters through every business type on the landing page. */
export function ScenarioShowcase() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % SCENARIOS.length), 3500);
    return () => clearInterval(t);
  }, [paused]);
  const sc = SCENARIOS[i]!;
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <WorldScene state={null} preview={sc} />
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Preview a business">
        {SCENARIOS.map((s, k) => (
          <button key={s.id} type="button" onClick={() => { setI(k); setPaused(true); }} aria-pressed={k === i}
            className={`rounded-full px-3 py-1 text-sm font-semibold ${k === i ? 'bg-white text-brand' : 'bg-white/15 text-white hover:bg-white/25'}`}>
            {s.icon} {s.title}
          </button>
        ))}
      </div>
    </div>
  );
}
