'use client';

import { useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { DOMAINS } from '@/content/types';
import { DOMAIN_META } from '@/content/domains';
import { date } from '@/lib/format';
import { deleteAccount, updateProfile } from './actions';

interface P { display_name: string; institution: string; programme: string; interests: string[]; show_on_leaderboard: boolean }
interface Stats {
  level: number; xp: number; learning: number; coursesDone: number; coursesTotal: number;
  caseSkill: number | null; casesSolved: number; bestCompany: number | null; companies: number;
  achievements: string[]; achievementsTotal: number;
}

const initials = (name: string, email: string) => (name.trim() || email).split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');

export function ProfileForms({ p, email, memberSince, stats }: { p: P; email: string; memberSince: string; stats: Stats }) {
  const [editing, setEditing] = useState(!p.display_name);
  const [s, save, saving] = useActionState(updateProfile, null as null | { ok?: string; error?: string });
  const [d, del, deleting] = useActionState(deleteAccount, null as null | { error?: string });
  const [notice, setNotice] = useState('');
  // A successful save returns to the read-only view; the server refreshes the data shown there.
  useEffect(() => { if (s?.ok) { setEditing(false); setNotice(s.ok); const t = setTimeout(() => setNotice(''), 3000); return () => clearTimeout(t); } }, [s]);

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-slate-200">
        <div className="h-20 bg-gradient-to-r from-brand to-accent" />
        <div className="flex flex-wrap items-end gap-4 px-6">
          <span className="-mt-10 grid h-20 w-20 place-items-center rounded-2xl border-4 border-white bg-ink font-display text-2xl font-bold text-white" aria-hidden="true">{initials(p.display_name, email)}</span>
          <div className="min-w-0 flex-1 pt-3">
            <h1 className="h1 truncate">{p.display_name || 'Your profile'}</h1>
            <p className="text-sm text-mute">{[p.programme, p.institution].filter(Boolean).join(' · ') || 'Add your institution and programme'}</p>
          </div>
          {!editing && <button className="btn mb-1" onClick={() => setEditing(true)}>Edit profile</button>}
        </div>

        {notice && <p role="status" className="mx-6 mt-4 rounded-lg bg-green-50 p-2 text-sm font-semibold text-green-800">{notice}</p>}

        {!editing ? (
          <div className="grid gap-6 p-6 md:grid-cols-2">
            <dl className="grid content-start gap-3 text-sm">
              <div><dt className="text-mute">Email</dt><dd className="font-semibold">{email}</dd></div>
              <div><dt className="text-mute">Member since</dt><dd className="font-semibold">{date(memberSince)}</dd></div>
              <div><dt className="text-mute">Leaderboards</dt><dd className="font-semibold">{p.show_on_leaderboard ? 'Shown by display name' : 'Hidden from others'}</dd></div>
              <div><dt className="text-mute">Domains you care about</dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">{p.interests.length ? p.interests.map((x) => <span key={x} className="tag">{DOMAIN_META[x as keyof typeof DOMAIN_META]?.icon} {x}</span>) : <span className="text-mute">None chosen yet</span>}</dd></div>
            </dl>
            <div className="grid grid-cols-2 gap-3 self-start">
              {[
                ['Level', `${stats.level}`, `${stats.xp} XP`],
                ['Learning score', `${stats.learning}/100`, `${stats.coursesDone} of ${stats.coursesTotal} courses`],
                ['Case skill', stats.caseSkill !== null ? `${stats.caseSkill.toFixed(1)}/5` : '–', `${stats.casesSolved} first attempts`],
                ['Best company', stats.bestCompany !== null ? `${stats.bestCompany}/100` : '–', `${stats.companies} founded`],
              ].map(([l, v, n]) => (
                <div key={l} className="rounded-xl bg-brand-soft/50 p-3"><span className="block text-xs text-mute">{l}</span><b className="block font-display text-2xl">{v}</b><span className="text-xs text-mute">{n}</span></div>
              ))}
            </div>
            <div className="md:col-span-2">
              <h2 className="font-display text-lg font-bold">Achievements · {stats.achievements.length} of {stats.achievementsTotal}</h2>
              <p className="mt-2 flex flex-wrap gap-2">{stats.achievements.length ? stats.achievements.map((a) => <span key={a} className="tag bg-brand text-white">🏅 {a}</span>) : <span className="text-sm text-mute">None yet. <Link href="/progress" className="underline">See how to earn them</Link>.</span>}</p>
            </div>
          </div>
        ) : (
          <form action={save} className="grid gap-4 p-6">
            <div><label className="label" htmlFor="display_name">Display name (shown on leaderboards)</label><input id="display_name" name="display_name" defaultValue={p.display_name} maxLength={60} required className="field" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="institution">Institution</label><input id="institution" name="institution" defaultValue={p.institution} maxLength={80} className="field" /></div>
              <div><label className="label" htmlFor="programme">Programme and year</label><input id="programme" name="programme" defaultValue={p.programme} maxLength={40} placeholder="BBA year 2" className="field" /></div>
            </div>
            <fieldset><legend className="label">Domains you care about</legend>
              <div className="flex flex-wrap gap-2">{DOMAINS.map((x) => <label key={x} className="chip cursor-pointer gap-2"><input type="checkbox" name="interests" value={x} defaultChecked={p.interests.includes(x)} />{DOMAIN_META[x].icon} {x}</label>)}</div>
            </fieldset>
            <label className="flex items-center gap-2"><input type="checkbox" name="show_on_leaderboard" defaultChecked={p.show_on_leaderboard} /> Show me on leaderboards</label>
            <p aria-live="polite" className="text-sm font-semibold text-red-700">{s?.error}</p>
            <div className="flex gap-2">
              <button className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
              {p.display_name && <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>Cancel</button>}
            </div>
          </form>
        )}
      </section>

      <h2 className="h2 mt-12">Your data</h2>
      <p className="muted">Download everything VENTUREVERSE stores about you, or delete your account and all its data permanently.</p>
      <a href="/api/export" className="btn-ghost mt-3">Download my data (JSON)</a>
      <details className="mt-6 max-w-sm rounded-2xl border border-red-200 p-4">
        <summary className="cursor-pointer font-semibold text-red-700">Delete my account</summary>
        <form action={del} className="mt-3 grid gap-2">
          <label className="label" htmlFor="confirm">Type DELETE to remove your account</label>
          <input id="confirm" name="confirm" className="field" autoComplete="off" />
          <p aria-live="polite" className="text-sm font-semibold text-red-700">{d?.error}</p>
          <button className="inline-flex min-h-11 w-fit items-center rounded-lg bg-red-700 px-4 font-semibold text-white" disabled={deleting}>Delete my account</button>
        </form>
      </details>
    </>
  );
}
