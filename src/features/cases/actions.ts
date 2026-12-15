'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { CASES } from '@/content/cases';
import { ANSWER_FIELDS, MAX_ATTEMPTS, RUBRIC_VERSION, type Answer } from '@/content/rubric';
import { requireUser } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { serverEnv } from '@/lib/env.server';
import { evaluateAnswer, gateAnswer, PROMPT_VERSION } from '@/lib/ai/evaluator';
import { aiAllowed, llm, logAiCall } from '@/lib/ai/guard';
import { awardXp, refreshAchievements } from '@/lib/progress';
import { XP } from '@/lib/scoring';

const answerSchema = z.object(Object.fromEntries(ANSWER_FIELDS.map((f) => [f.key, z.string().max(20_000).default('')]))) as unknown as z.ZodType<Answer>;
const caseId = z.string().refine((v) => CASES.some((c) => c.id === v), 'Unknown case');

export async function saveDraft(id: string, answer: Answer) {
  const cid = caseId.parse(id);
  const a = answerSchema.parse(answer);
  const { user, supabase } = await requireUser();
  await supabase.from('case_drafts').upsert({ user_id: user.id, case_id: cid, answer: a, updated_at: new Date().toISOString() });
  return { ok: true };
}

type Result = { ok: true; submissionId: string } | { ok: false; error: string; submissionId?: string };

export async function submitCase(id: string, answer: Answer): Promise<Result> {
  const cid = caseId.parse(id);
  const a = answerSchema.parse(answer);
  const gate = gateAnswer(a);
  if (gate) return { ok: false, error: gate };
  const { user } = await requireUser();
  const admin = supabaseAdmin();
  const { count } = await admin.from('case_submissions').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('case_id', cid);
  const attempt = (count ?? 0) + 1;
  if (attempt > MAX_ATTEMPTS) return { ok: false, error: 'You have used all attempts for this case.' };
  // The submission is stored before any AI call, so a failed evaluation never loses work (test EVAL-06).
  const { data: sub, error } = await admin.from('case_submissions').insert({ user_id: user.id, case_id: cid, attempt, answer: a }).select('id').single();
  if (error || !sub) return { ok: false, error: 'Could not save your answer. Try again.' };
  const r = await runEvaluation(user.id, sub.id);
  revalidatePath(`/cases/${cid}`);
  return r.ok ? { ok: true, submissionId: sub.id } : { ok: false, error: r.error, submissionId: sub.id };
}

export async function retryEvaluation(submissionId: string): Promise<Result> {
  const { user } = await requireUser();
  const r = await runEvaluation(user.id, z.uuid().parse(submissionId));
  const { data } = await supabaseAdmin().from('case_submissions').select('case_id').eq('id', submissionId).single();
  if (data) revalidatePath(`/cases/${data.case_id}`);
  return r.ok ? { ok: true, submissionId } : { ok: false, error: r.error, submissionId };
}

async function runEvaluation(userId: string, submissionId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = supabaseAdmin();
  const { data: sub } = await admin.from('case_submissions').select('*').eq('id', submissionId).eq('user_id', userId).single();
  if (!sub) return { ok: false, error: 'Submission not found.' };
  if (sub.status === 'evaluated') return { ok: true };
  const c = CASES.find((x) => x.id === sub.case_id);
  if (!c) return { ok: false, error: 'This case no longer exists.' };
  const call = llm();
  if (!call) return { ok: false, error: 'AI evaluation is not configured yet (ANTHROPIC_API_KEY missing). Your answer is saved.' };
  if (!(await aiAllowed(admin, userId))) return { ok: false, error: 'You have reached today’s evaluation limit. Your answer is saved; try again tomorrow.' };
  const model = serverEnv().EVAL_MODEL;
  try {
    const { evaluation: e, usage } = await evaluateAnswer(call, model, c, sub.answer as Answer);
    await logAiCall(admin, { user_id: userId, purpose: 'case_eval', model, input_tokens: usage.inputTokens, output_tokens: usage.outputTokens, latency_ms: usage.latencyMs, ok: true });
    const { error } = await admin.from('evaluations').insert({
      submission_id: sub.id, user_id: userId, model, prompt_version: PROMPT_VERSION, rubric_version: RUBRIC_VERSION,
      overall: e.overall, criteria: e.criteria, strengths: e.strengths, weaknesses: e.weaknesses, next_step: e.nextStep, flag: e.flag, dropped_quotes: e.droppedQuotes,
    });
    if (error) throw new Error(error.message);
    await admin.from('case_submissions').update({ status: 'evaluated' }).eq('id', sub.id);
    await awardXp(admin, userId, 'case', sub.id, e.overall * XP.casePerPoint);
    await refreshAchievements(admin, userId);
    return { ok: true };
  } catch {
    await logAiCall(admin, { user_id: userId, purpose: 'case_eval', model, input_tokens: 0, output_tokens: 0, latency_ms: 0, ok: false });
    await admin.from('case_submissions').update({ status: 'failed' }).eq('id', sub.id);
    return { ok: false, error: 'The evaluation did not finish. Your answer is saved; press “Evaluate now” to retry.' };
  }
}

export async function disputeEvaluation(evaluationId: string, reason: string) {
  const { user, supabase } = await requireUser();
  const r = z.string().trim().min(10, 'Explain in at least 10 characters.').max(1000).safeParse(reason);
  if (!r.success) return { error: r.error.issues[0]?.message };
  const { error } = await supabase.from('score_disputes').insert({ user_id: user.id, evaluation_id: z.uuid().parse(evaluationId), reason: r.data });
  if (error) return { error: error.code === '23505' ? 'You have already disputed this score.' : 'Could not send. Try again.' };
  return { ok: true };
}
