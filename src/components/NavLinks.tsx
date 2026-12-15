'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [['/dashboard', 'Dashboard'], ['/academy', 'Academy'], ['/cases', 'Case Arena'], ['/world', 'Startup World'], ['/leaderboard', 'Leaderboard'], ['/progress', 'My progress'], ['/profile', 'Profile']] as const;

export function NavLinks() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="order-4 -mx-1 flex w-full gap-1 overflow-x-auto lg:order-2 lg:w-auto">
      {NAV.map(([href, label]) => {
        const on = path === href || path.startsWith(href + '/');
        return <Link key={href} href={href} aria-current={on ? 'page' : undefined} className={`flex-none whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold ${on ? 'bg-white/15 text-white' : 'text-brand-soft hover:bg-white/10'}`}>{label}</Link>;
      })}
    </nav>
  );
}
