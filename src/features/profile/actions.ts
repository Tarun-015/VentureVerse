'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { DOMAINS } from '@/content/types';
import { requireUser } from '@/lib/auth';

const schema = z.object({
  display_name: z.string().trim().min(1, 'Enter your name.').max(60),
  institution: z.string().trim().max(80),
  programme: z.string().trim().max(40),
  interests: z.array(z.enum(DOMAINS)),
  show_on_leaderboard: z.boolean(),
});

export async function updateProfile(_: unknown, form: FormData) {
  const parsed = schema.safeParse({
    display_name: form.get('display_name') ?? '', institution: form.get('institution') ?? '', programme: form.get('programme') ?? '',
    interests: form.getAll('interests'), show_on_leaderboard: form.get('show_on_leaderboard') === 'on',
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { user, supabase } = await requireUser();
  const { error } = await supabase.from('profiles').update({ ...parsed.data, updated_at: new Date().toISOString() }).eq('id', user.id);
  if (error) return { error: 'Could not save. Try again.' };
  revalidatePath('/', 'layout');
  return { ok: 'Profile saved.' };
}

export async function deleteAccount(_: unknown, form: FormData) {
  if (form.get('confirm') !== 'DELETE') return { error: 'Type DELETE to confirm.' };
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc('delete_my_account');
  if (error) return { error: 'Could not delete the account. Try again.' };
  await supabase.auth.signOut();
  redirect('/?deleted=1');
}
