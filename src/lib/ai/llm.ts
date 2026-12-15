export interface LlmResult { text: string; inputTokens: number; outputTokens: number; latencyMs: number }
export type LlmCall = (args: { model: string; system: string; prompt: string; maxTokens: number }) => Promise<LlmResult>;

/** Calls the Anthropic Messages API. Swap this one function to change provider. */
export function anthropicCaller(apiKey: string, fetchImpl: typeof fetch = fetch): LlmCall {
  return async ({ model, system, prompt, maxTokens }) => {
    const t0 = Date.now();
    const res = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: maxTokens, temperature: 0, system, messages: [{ role: 'user', content: prompt }] }),
      signal: AbortSignal.timeout(55_000),
    });
    if (!res.ok) throw new Error(`LLM request failed with status ${res.status}`);
    const body = (await res.json()) as { content?: { type: string; text?: string }[]; usage?: { input_tokens?: number; output_tokens?: number } };
    const text = (body.content ?? []).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('');
    return { text, inputTokens: body.usage?.input_tokens ?? 0, outputTokens: body.usage?.output_tokens ?? 0, latencyMs: Date.now() - t0 };
  };
}
