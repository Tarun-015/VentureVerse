import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { seasonId } from '@/lib/scoring';

export const metadata: Metadata = { title: 'Leaderboard' };

function prevSeason(s: string) {
  // Thursday of ISO week w is always in ISO year y; step back 7 days and re-derive the id.
  const [y, w] = s.split('-W').map(Number) as [number, number];
  const jan4 = new Date(Date.UTC(y, 0, 4));
  const thursday = new Date(jan4.getTime() + ((w - 1) * 7 + (4 - (jan4.getUTCDay() || 7))) * 86400000);
  return seasonId(new Date(thursday.getTime() - 7 * 86400000));
}

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<{ board?: string; season?: string }> }) {
  const sp = await searchParams;
  const board = sp.board === 'xp' ? 'xp' : 'season';
  const current = seasonId();
  const season = sp.season && /^\d{4}-W\d{2}$/.test(sp.season) ? sp.season : current;
  const { supabase } = await requireUser();
  const { data, error } = board === 'xp'
    ? await supabase.rpc('xp_leaderboard', { p_limit: 50 })
    : await supabase.rpc('season_leaderboard', { p_season: season, p_limit: 50 });
  const rows = (data ?? []) as { rank: number; display_name: string; company?: string; score?: number; xp?: number; is_me: boolean }[];
  return (
    <main className="page">
      <h1 className="h1">Leaderboard</h1>
      <p className="mt-2 max-w-prose muted">Season rankings are fair because everyone in a week plays the same seeded market and the same events, and each student gets one run per week. Only your display name is shown; you can hide yourself in your profile.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/leaderboard" className="chip" aria-pressed={board === 'season'}>Weekly season</Link>
        <Link href="/leaderboard?board=xp" className="chip" aria-pressed={board === 'xp'}>All-time XP</Link>
      </div>
      {board === 'season' && (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span className="font-semibold">Season {season}{season === current ? ' (this week)' : ''}</span>
          <Link className="underline" href={`/leaderboard?season=${prevSeason(season)}`}>← Previous week</Link>
          {season !== current && <Link className="underline" href="/leaderboard">This week →</Link>}
        </div>
      )}
      {error ? <p className="mt-6 text-red-700">Could not load the leaderboard.</p> : rows.length === 0 ? (
        <p className="mt-6 rounded-xl bg-brand-soft/50 p-4">No finished runs yet. <Link href="/world" className="font-semibold underline">Play this week’s season</Link> to take first place.</p>
      ) : (
        <ol className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200">
          {rows.map((r, i) => (
            <li key={i} className={`grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 ${r.is_me ? 'bg-brand-soft/60 font-semibold' : ''}`}>
              <span className={`font-display text-2xl font-bold ${Number(r.rank) <= 3 ? 'text-accent' : 'text-mute'}`}>{r.rank}</span>
              <span className="min-w-0 truncate">{r.display_name}{r.is_me ? ' (you)' : ''}{r.company ? <span className="text-mute"> · {r.company}</span> : null}</span>
              <span className="font-display text-xl font-bold">{board === 'xp' ? `${r.xp} XP` : `${r.score}/100`}</span>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
