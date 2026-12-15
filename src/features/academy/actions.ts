'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { RESOURCES } from '@/content/resources';
import { requireUser } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { awardXp, refreshAchievements } from '@/lib/progress';
import { XP } from '@/lib/scoring';

const id = z.string().refine((v) => RESOURCES.some((r) => r.id === v), 'Unknown resource');

export async function toggleResource(resourceId: string, done: boolean) {
  const rid = id.parse(resourceId);
  const { user, supabase } = await requireUser();
  // Self-reported: written with the student's own client under RLS.
  const { error } = await supabase.from('resource_progress').upsert({ user_id: user.id, resource_id: rid, done: !!done, updated_at: new Date().toISOString() });
  if (error) return { error: 'Could not save. Try again.' };
  if (done) await awardXp(supabaseAdmin(), user.id, 'resource', rid, XP.resource);
  revalidatePath('/academy');
  return { ok: true };
}

export async function submitQuiz(resourceId: string, answers: number[]) {
  const rid = id.parse(resourceId);
  const r = RESOURCES.find((x) => x.id === rid)!;
  const parsed = z.array(z.number().int().min(0).max(9)).length(r.quiz.length).safeParse(answers);
  if (!parsed.success) return { error: 'Answer every question.' } as const;
  const { user } = await requireUser();
  // Scored on the server against content the browser never sees before submitting (test ACAD-04).
  const results = r.quiz.map((q, i) => ({ chosen: parsed.data[i]!, answer: q.answer, correct: parsed.data[i] === q.answer, why: q.why }));
  const correct = results.filter((x) => x.correct).length;
  const admin = supabaseAdmin();
  await admin.from('quiz_attempts').insert({ user_id: user.id, resource_id: rid, answers: parsed.data, correct, total: r.quiz.length });
  const passed = correct * 3 >= r.quiz.length * 2;
  if (passed) await awardXp(admin, user.id, 'quiz', rid, XP.quizPass);
  const earned = await refreshAchievements(admin, user.id);
  revalidatePath('/academy');
  return { correct, total: r.quiz.length, passed, results, earned } as const;
}
