import Link from 'next/link';
import { DOMAIN_META } from '@/content/domains';
import type { Domain } from '@/content/types';

interface Item { id: string; title: string; domain: Domain; level: string; minutes: number; question: string; best: number | null }

/** Filtering happens on the server (see the cases page); this only lays out the cards. */
export function CaseList({ items }: { items: Item[] }) {
  if (items.length === 0) {
    return <p className="mt-4 rounded-xl bg-brand-soft/50 p-4">No cases match these filters yet. Try another level or domain.</p>;
  }
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((c) => (
        <Link key={c.id} href={`/cases/${c.id}`} className="card group flex flex-col gap-2 transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`tag lvl-${c.level}`}>{c.level}</span>
            <span className="tag">{DOMAIN_META[c.domain].icon} {c.domain}</span>
            <span className="text-xs text-mute">about {c.minutes} min</span>
          </div>
          <h3 className="font-display text-lg font-bold group-hover:text-brand">{c.title}</h3>
          <p className="text-sm text-mute">{c.question}</p>
          <span className="mt-auto flex items-center justify-between pt-2 font-semibold">
            {c.best !== null ? <span className="text-green-700">Best {c.best.toFixed(1)}/5 · try again →</span> : <span className="text-brand">Start case →</span>}
          </span>
        </Link>
      ))}
    </div>
  );
}
