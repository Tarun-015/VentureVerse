import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { serverEnv } from '@/lib/env.server';
import { anthropicCaller, type LlmCall } from './llm';

/** Per-student daily cap on AI calls (cost control). */
export async function aiAllowed(admin: SupabaseClient, userId: string): Promise<boolean> {
  const since = new Date(); since.setUTCHours(0, 0, 0, 0);
  const { count } = await admin.from('ai_calls').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', since.toISOString());
  return (count ?? 0) < serverEnv().AI_DAILY_LIMIT;
}

export async function logAiCall(admin: SupabaseClient, row: { user_id: string; purpose: string; model: string; input_tokens: number; output_tokens: number; latency_ms: number; ok: boolean }) {
  await admin.from('ai_calls').insert(row);
}

export function llm(): LlmCall | null {
  const key = serverEnv().ANTHROPIC_API_KEY;
  return key ? anthropicCaller(key) : null;
}
