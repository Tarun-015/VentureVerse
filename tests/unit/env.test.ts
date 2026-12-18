import { describe, expect, it } from 'vitest';
import { isAuthConfigured, parsePublicEnv } from '@/lib/env';

describe('FND-02 environment validation', () => {
  it('names every missing variable', () => {
    expect(() => parsePublicEnv({})).toThrow(/NEXT_PUBLIC_SUPABASE_URL.*NEXT_PUBLIC_SUPABASE_ANON_KEY/);
  });
  it('accepts a complete configuration and defaults the site URL', () => {
    const env = parsePublicEnv({ NEXT_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'x'.repeat(40) });
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('http://localhost:3000');
  });
  it('rejects a malformed URL', () => {
    expect(() => parsePublicEnv({ NEXT_PUBLIC_SUPABASE_URL: 'not a url', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'x'.repeat(40) })).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });
});

describe('isAuthConfigured', () => {
  it('is false when the Supabase variables are missing (a fresh deployment)', () => {
    expect(isAuthConfigured({})).toBe(false);
  });
  it('is true for a complete configuration', () => {
    expect(isAuthConfigured({ NEXT_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'x'.repeat(40) })).toBe(true);
  });
});
