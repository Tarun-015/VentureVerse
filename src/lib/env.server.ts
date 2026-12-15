import 'server-only';
import { z } from 'zod';

const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20, 'SUPABASE_SERVICE_ROLE_KEY is missing'),
  ANTHROPIC_API_KEY: z.string().optional(),
  EVAL_MODEL: z.string().default('claude-sonnet-5-5'),
  ADVISOR_MODEL: z.string().default('claude-haiku-5-5'),
  AI_DAILY_LIMIT: z.coerce.number().int().positive().default(20),
});
export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | null = null;
/** Server-only secrets. Never import this file from a client component. */
export function serverEnv(): ServerEnv {
  if (cached) return cached;
  const r = serverSchema.safeParse({
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || undefined,
    EVAL_MODEL: process.env.EVAL_MODEL || undefined,
    ADVISOR_MODEL: process.env.ADVISOR_MODEL || undefined,
    AI_DAILY_LIMIT: process.env.AI_DAILY_LIMIT || undefined,
  });
  if (!r.success) throw new Error('Invalid server environment: ' + r.error.issues.map((i) => i.path.join('.')).join(', '));
  cached = r.data;
  return cached;
}
