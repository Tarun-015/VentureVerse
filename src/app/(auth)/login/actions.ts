'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';
import { isAuthConfigured, publicEnv } from '@/lib/env';

const NOT_SET_UP = 'Accounts are not available yet: this site has not been connected to its database. Please try again later.';

const credentials = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

export type AuthState = { error?: string; info?: string };

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = credentials.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  if (!isAuthConfigured()) return { error: NOT_SET_UP };
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  // One generic message: never reveal whether the email exists (test AUTH-02).
  if (error) return { error: 'Email or password is incorrect.' };
  redirect('/dashboard');
}

const signupSchema = credentials.extend({
  name: z.string().trim().min(1, 'Enter your name.').max(60),
  adult: z.literal('on', { message: 'VENTUREVERSE is for students aged 18 and over.' }),
});

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  if (!isAuthConfigured()) return { error: NOT_SET_UP };
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.name },
      emailRedirectTo: `${publicEnv().NEXT_PUBLIC_SITE_URL}/auth/confirm`,
    },
  });
  if (error) return { error: 'Could not create the account. Try again in a minute.' };
  return { info: 'Check your inbox for a link to confirm your email.' };
}

export async function signOut() {
  if (!isAuthConfigured()) redirect('/');
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  redirect('/');
}
