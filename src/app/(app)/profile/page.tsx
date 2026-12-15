import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { loadSummary } from '@/lib/summary';
import { ProfileForms } from '@/features/profile/ProfileForms';
import { ACHIEVEMENTS } from '@/lib/scoring';

export const metadata: Metadata = { title: 'Profile' };

export default async function ProfilePage() {
  const { user, supabase } = await requireUser();
  const s = await loadSummary(supabase);
  const p = s.profile as null | { display_name: string; institution: string; programme: string; interests: string[]; show_on_leaderboard: boolean; created_at: string };
  const profile = p ?? { display_name: '', institution: '', programme: '', interests: [], show_on_leaderboard: true, created_at: user.created_at };
  const stats = {
    level: s.xp.level, xp: s.xp.total, learning: s.learning.score, coursesDone: s.learning.done, coursesTotal: s.learning.total,
    caseSkill: s.cases.overall, casesSolved: s.cases.n, bestCompany: s.company.best, companies: s.company.all.length,
    achievements: ACHIEVEMENTS.filter((a) => s.achievements.has(a.code)).map((a) => a.name), achievementsTotal: ACHIEVEMENTS.length,
  };
  return (
    <main className="page max-w-4xl">
      <ProfileForms p={profile} email={user.email ?? ''} memberSince={profile.created_at} stats={stats} />
    </main>
  );
}
