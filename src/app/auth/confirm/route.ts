import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { supabaseServer } from '@/lib/supabase/server';
import { isAuthConfigured } from '@/lib/env';

/** Email verification link target (test AUTH-01). */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  if (!isAuthConfigured()) return NextResponse.redirect(new URL('/login?setup=1', url));
  const token_hash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as EmailOtpType | null;
  if (token_hash && type) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.verifyOtp({ token_hash, type });
    if (!error) return NextResponse.redirect(new URL('/dashboard', url));
  }
  return NextResponse.redirect(new URL('/login?error=link', url));
}
