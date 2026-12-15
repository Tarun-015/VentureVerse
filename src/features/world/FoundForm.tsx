'use client';

import { useActionState, useState } from 'react';
import { SCENARIOS, customScenario, type Kind, type Scenario } from '@/lib/sim/scenarios';
import { WorldScene } from '@/components/WorldScene';
import { foundCompany } from './actions';

export function FoundForm({ season, seasonPlayed, featuredId }: { season: string; seasonPlayed: boolean; featuredId: string }) {
  const [state, action, pending] = useActionState(async (_: unknown, form: FormData) => foundCompany(form), null as null | { error?: string; ok?: boolean });
  const [mode, setMode] = useState<'season' | 'free'>(seasonPlayed ? 'free' : 'season');
  const [pick, setPick] = useState<string>(featuredId);
  const [custom, setCustom] = useState({ product: '', unitOne: '', unitMany: '', kind: 'goods' as Kind, price: 500 });
  const featured = SCENARIOS.find((s) => s.id === featuredId)!;
  const chosenId = mode === 'season' ? featuredId : pick;
  const preview: Scenario = chosenId === 'custom'
    ? customScenario({ ...custom, product: custom.product || 'Your product', price: Math.min(35_000, Math.max(35, custom.price || 500)) })
    : SCENARIOS.find((s) => s.id === chosenId)!;
  const [name, setName] = useState('');

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-5">
        <fieldset className="grid gap-2">
          <legend className="label text-white">1 · How do you want to play?</legend>
          <label className={`cursor-pointer rounded-lg border p-3 ${mode === 'season' ? 'border-white bg-white/15' : 'border-white/40'} ${seasonPlayed ? 'opacity-60' : ''}`}>
            <input type="radio" name="mode" value="season" checked={mode === 'season'} disabled={seasonPlayed} onChange={() => setMode('season')} className="mr-2" />
            <b>Weekly season {season}</b> · this week everyone runs a <b>{featured.icon} {featured.title.toLowerCase()}</b> in the same market with the same events. Ranked. {seasonPlayed && '(already played this week)'}
          </label>
          <label className={`cursor-pointer rounded-lg border p-3 ${mode === 'free' ? 'border-white bg-white/15' : 'border-white/40'}`}>
            <input type="radio" name="mode" value="free" checked={mode === 'free'} onChange={() => setMode('free')} className="mr-2" />
            <b>Free play</b> · pick any business, or invent your own. Practice; not ranked.
          </label>
        </fieldset>

        {mode === 'free' && (
          <fieldset>
            <legend className="label text-white">2 · Choose your business</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {[...SCENARIOS, { id: 'custom', icon: '✏️', title: 'My own product', blurb: 'Describe anything you want to sell: food, a service, an app, a school…', kind: 'goods' as Kind }].map((s) => (
                <label key={s.id} className={`cursor-pointer rounded-lg border p-3 text-sm ${pick === s.id ? 'border-white bg-white text-ink' : 'border-white/40 hover:bg-white/10'}`}>
                  <input type="radio" name="scenario" value={s.id} checked={pick === s.id} onChange={() => setPick(s.id)} className="sr-only" />
                  <span className="text-2xl" aria-hidden="true">{s.icon}</span> <b className="font-display text-base">{s.title}</b>
                  <span className={`block ${pick === s.id ? 'text-mute' : 'text-brand-soft'}`}>{s.blurb}</span>
                  {s.id !== 'custom' && <span className={`mt-1 inline-block rounded-full px-2 text-xs font-semibold ${pick === s.id ? 'bg-brand-soft' : 'bg-white/15'}`}>{s.kind === 'goods' ? 'Make and sell stock' : 'Monthly subscriptions'}</span>}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {mode === 'free' && pick === 'custom' && (
          <fieldset className="grid gap-3 rounded-xl bg-white/10 p-4">
            <legend className="label text-white">Describe your product</legend>
            <div><label htmlFor="product" className="label text-white">What do you sell?</label>
              <input id="product" name="product" required minLength={2} maxLength={40} placeholder="e.g. Organic dog treats, Coding classes for kids" value={custom.product} onChange={(e) => setCustom({ ...custom, product: e.target.value })} className="field bg-white text-ink" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label htmlFor="unitOne" className="label text-white">One of it is a…</label>
                <input id="unitOne" name="unitOne" required maxLength={20} placeholder="pack / student" value={custom.unitOne} onChange={(e) => setCustom({ ...custom, unitOne: e.target.value })} className="field bg-white text-ink" /></div>
              <div><label htmlFor="unitMany" className="label text-white">Plural</label>
                <input id="unitMany" name="unitMany" required maxLength={20} placeholder="packs / students" value={custom.unitMany} onChange={(e) => setCustom({ ...custom, unitMany: e.target.value })} className="field bg-white text-ink" /></div>
            </div>
            <fieldset className="grid gap-2 sm:grid-cols-2">
              <legend className="label text-white">How do customers pay?</legend>
              {([['goods', 'Once, per item', 'You make stock ahead and sell it'], ['subscription', 'Every month', 'Members, students or subscribers']] as const).map(([k, t, n]) => (
                <label key={k} className={`cursor-pointer rounded-lg border p-2 text-sm ${custom.kind === k ? 'border-white bg-white text-ink' : 'border-white/40'}`}>
                  <input type="radio" name="kind" value={k} checked={custom.kind === k} onChange={() => setCustom({ ...custom, kind: k })} className="mr-2" /><b>{t}</b><span className="block text-xs opacity-80">{n}</span>
                </label>
              ))}
            </fieldset>
            <div><label htmlFor="price" className="label text-white">Typical price in your market (₹{custom.kind === 'subscription' ? ' per month' : ' each'})</label>
              <input id="price" name="price" type="number" required min={35} max={35000} step={1} value={custom.price} onChange={(e) => setCustom({ ...custom, price: Number(e.target.value) })} className="field bg-white text-ink" />
              <p className="mt-1 text-xs text-brand-soft">Sets the price range, costs and rivals. Between ₹35 and ₹35,000.</p></div>
          </fieldset>
        )}

        <div>
          <label htmlFor="name" className="label text-white">{mode === 'free' ? '3' : '2'} · Company name</label>
          <input id="name" name="name" maxLength={28} placeholder={preview.defaultCompany} value={name} onChange={(e) => setName(e.target.value)} className="field bg-white text-ink" />
        </div>
        {state?.error && <p className="rounded-lg bg-white p-2 font-semibold text-red-700">{state.error}</p>}
        <button disabled={pending} className="btn-accent">{pending ? 'Opening…' : `Open your ${preview.title.toLowerCase()}`}</button>
      </div>
      <div className="min-w-0">
        <WorldScene state={null} preview={preview} />
        <p className="mt-2 text-sm text-brand-soft">{preview.icon} <b className="text-white">{preview.title}</b> · {preview.kind === 'goods' ? `you make ${preview.unit.many} and sell them` : `${preview.customerWord.many} pay monthly`} · prices ₹{preview.price.min.toLocaleString('en-IN')}–₹{preview.price.max.toLocaleString('en-IN')} · rivals {preview.rivals.join(' and ')}</p>
      </div>
    </form>
  );
}
