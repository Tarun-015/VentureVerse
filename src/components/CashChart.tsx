'use client';

import { useEffect, useRef, useState } from 'react';
import type { RoundReport } from '@/lib/sim/engine';
import { inr, lakh } from '@/lib/format';

/** Cash and revenue by month, drawn at the container's real width. */
export function CashChart({ history, startCash }: { history: RoundReport[]; startCash: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(320);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e!.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = 220, L = 58, R = 12, T = 12, B = 28;
  const cash = [startCash, ...history.map((r) => r.cash)];
  const rev = [0, ...history.map((r) => r.revenue)];
  const max = Math.max(...cash, ...rev, 1), min = Math.min(0, ...cash);
  const X = (i: number) => L + ((w - L - R) * i) / 12;
  const Y = (v: number) => T + (H - T - B) * (1 - (v - min) / (max - min || 1));
  const path = (a: number[]) => a.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  const ticks = [min, (min + max) / 2, max];
  return (
    <div ref={ref} className="w-full min-w-0">
      <svg className="block h-auto max-w-full" width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label="Line chart of cash and revenue by month">
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={L} x2={w - R} y1={Y(t)} y2={Y(t)} stroke="#e2e8f0" />
            <text x={L - 6} y={Y(t) + 4} textAnchor="end" fontSize="12" fill="#4b5268">{lakh(t)}</text>
          </g>
        ))}
        {min < 0 && <line x1={L} x2={w - R} y1={Y(0)} y2={Y(0)} stroke="#4b5268" strokeDasharray="4 4" />}
        {[0, 3, 6, 9, 12].map((i) => <text key={i} x={X(i)} y={H - 8} textAnchor="middle" fontSize="12" fill="#4b5268">{i ? `M${i}` : 'Start'}</text>)}
        <path d={path(cash)} fill="none" stroke="#1f3fd1" strokeWidth="3" />
        <path d={path(rev)} fill="none" stroke="#ff5a3c" strokeWidth="3" />
        {cash.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="3.5" fill="#1f3fd1"><title>{`Month ${i}: cash ${inr(v)}`}</title></circle>)}
      </svg>
      <p className="text-sm"><span className="font-bold text-brand">━ Cash</span>&nbsp;&nbsp;<span className="font-bold text-accent">━ Revenue</span></p>
    </div>
  );
}
