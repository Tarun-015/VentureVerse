import Link from 'next/link';
import { DOMAIN_META } from '@/content/domains';
import type { Domain } from '@/content/types';

export interface DomainStat { domain: Domain; total: number; done: number; note: string }

/**
 * Domain picker as real links (?domain=…), filtered on the server.
 * Works before JavaScript loads, can be bookmarked, and the back button behaves.
 */
export function DomainCards({ base, stats, active, extra = {}, allNote }: { base: string; stats: DomainStat[]; active: Domain | 'All'; extra?: Record<string, string>; allNote: string }) {
  const href = (d: Domain | 'All') => {
    const q = new URLSearchParams({ ...extra, ...(d === 'All' ? {} : { domain: d }) }).toString();
    return q ? `${base}?${q}` : base;
  };
  const card = 'flex min-h-28 flex-col gap-1 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md';
  return (
    <nav aria-label="Domains" className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Link href={href('All')} scroll={false} aria-current={active === 'All' ? 'page' : undefined}
        className={`${card} ${active === 'All' ? 'border-brand bg-brand text-white' : 'border-slate-200 bg-white'}`}>
        <span className="text-2xl" aria-hidden="true">✨</span>
        <b className="font-display">All</b>
        <span className={`text-xs ${active === 'All' ? 'text-brand-soft' : 'text-mute'}`}>{allNote}</span>
      </Link>
      {stats.map((s) => {
        const on = active === s.domain;
        return (
          <Link key={s.domain} href={href(s.domain)} scroll={false} aria-current={on ? 'page' : undefined}
            className={`${card} ${on ? 'border-brand bg-brand text-white' : 'border-slate-200 bg-white'}`}>
            <span className="text-2xl" aria-hidden="true">{DOMAIN_META[s.domain].icon}</span>
            <b className="font-display leading-tight">{s.domain}</b>
            <span className={`text-xs ${on ? 'text-brand-soft' : 'text-mute'}`}>{s.note}</span>
            <span className={`mt-auto h-1.5 overflow-hidden rounded-full ${on ? 'bg-white/30' : 'bg-slate-100'}`}>
              <i className={`block h-full ${on ? 'bg-white' : 'bg-accent'}`} style={{ width: `${s.total ? (100 * s.done) / s.total : 0}%` }} />
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
