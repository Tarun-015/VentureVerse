import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { levelFromXp } from '@/lib/scoring';
import { signOut } from '../(auth)/login/actions';
import { NavLinks } from '@/components/NavLinks';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase } = await requireUser(); // every page in this group requires a signed-in student (test AUTH-03)
  const { data: xp } = await supabase.from('xp_events').select('amount');
  const total = (xp ?? []).reduce((s, x) => s + x.amount, 0);
  const { level } = levelFromXp(total);
  return (
    <>
      <header className="sticky top-0 z-20 bg-brand text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 lg:flex-nowrap">
          <Link href="/dashboard" className="flex items-center gap-2 font-display text-lg font-bold">
            <svg width="24" height="24" viewBox="0 0 26 26" aria-hidden="true"><path d="M3 4h6l4 11 4-11h6l-8 18h-4z" fill="#fff" /><circle cx="21" cy="5" r="3" fill="#ff5a3c" /></svg>
            VENTUREVERSE
          </Link>
          <span className="order-2 ml-auto rounded-full bg-white px-3 py-1 text-sm font-bold text-brand lg:order-3">Level {level} · {total} XP</span>
          <form action={signOut} className="order-3 lg:order-4"><button className="rounded-md px-2 py-2 text-sm font-semibold">Log out</button></form>
          <NavLinks />
        </div>
      </header>
      {children}
      <footer className="mt-12 border-t border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-mute">Cases and companies are fictional. Course links go to the providers’ own pages. Simulation numbers come from a deterministic engine; AI writes feedback and explanations only.</div>
      </footer>
    </>
  );
}
