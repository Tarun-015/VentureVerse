import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { FoundForm } from '@/features/world/FoundForm';
import { GameClient } from '@/features/world/GameClient';
import { seasonId, seasonSeed } from '@/lib/scoring';
import { seasonScenario } from '@/lib/sim/scenarios';
import { scenarioOf } from '@/lib/sim/engine';
import { date } from '@/lib/format';
import type { GameState } from '@/lib/sim/engine';

export const metadata: Metadata = { title: 'Startup World' };

export default async function WorldPage() {
  const { supabase } = await requireUser();
  const season = seasonId();
  const { data: companies } = await supabase.from('sim_companies').select('id, name, mode, season, status, score, state, updated_at').order('updated_at', { ascending: false }).limit(20);
  const active = companies?.find((c) => c.status === 'active');
  if (active) return <GameClient company={{ id: active.id, name: active.name, mode: active.mode, season: active.season, state: active.state as GameState }} />;
  const seasonPlayed = !!companies?.some((c) => c.mode === 'season' && c.season === season);
  const past = (companies ?? []).filter((c) => c.status !== 'active');
  return (
    <>
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <h1 className="h1">Found your startup</h1>
          <p className="my-4 max-w-prose text-brand-soft">Pick a business, or invent one, and run it as founder-CEO for twelve months with ₹15 lakh, a small team and real rivals. Set prices, make or staff up, market and hire, then live with the results. Every number comes from the game engine and your decisions; AI only explains them.</p>
          <FoundForm season={season} seasonPlayed={seasonPlayed} featuredId={seasonScenario(seasonSeed(season)).id} />
        </div>
      </section>
      {past.length > 0 && (
        <section className="page">
          <h2 className="h2">Your companies</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-mute"><tr><th className="py-2">Company</th><th>Business</th><th>Mode</th><th>Result</th><th>Score</th><th>Last played</th></tr></thead>
              <tbody>
                {past.map((c) => (
                  <tr key={c.id} className="border-t border-slate-200">
                    <td className="py-2 font-semibold">{c.name}</td>
                    <td>{(() => { const sc = scenarioOf(c.state as GameState); return `${sc.icon} ${sc.title}`; })()}</td>
                    <td>{c.mode === 'season' ? `Season ${c.season}` : 'Free play'}</td>
                    <td className="capitalize">{c.status === 'archived' ? `closed after month ${(c.state as GameState).history.length}` : c.status}</td>
                    <td>{c.score ?? '–'}</td>
                    <td>{date(c.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
