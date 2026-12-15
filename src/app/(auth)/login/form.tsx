'use client';

import { useActionState } from 'react';
import { signIn, signUp, type AuthState } from './actions';

const input = 'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base';

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === 'signup' ? signUp : signIn, {});
  return (
    <form action={action} className="grid gap-4" noValidate>
      {mode === 'signup' && (
        <label className="grid gap-1 text-sm font-semibold">Full name<input name="name" className={input} autoComplete="name" /></label>
      )}
      <label className="grid gap-1 text-sm font-semibold">Email<input name="email" type="email" className={input} autoComplete="email" /></label>
      <label className="grid gap-1 text-sm font-semibold">Password<input name="password" type="password" className={input} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></label>
      {mode === 'signup' && (
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="adult" /> I am 18 or older.</label>
      )}
      <p aria-live="polite" className="min-h-5 text-sm font-semibold">
        {state.error && <span className="text-red-700">{state.error}</span>}
        {state.info && <span className="text-green-700">{state.info}</span>}
      </p>
      <button disabled={pending} className="min-h-11 rounded-lg bg-brand font-semibold text-white disabled:opacity-50">
        {pending ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'}
      </button>
    </form>
  );
}
