/**
 * Talks to the language model the user runs locally via `mlx_lm.server`
 * (OpenAI-compatible API). Conversation storage lives in the browser
 * (see `db.ts`) — this module only handles inference.
 *
 * Server URL and model name are user-configurable (see `modelConfig.ts`), e.g.:
 *   mlx_lm.server --model Qwen3.5-4B-Dici --port 8000
 */

import { getModelConfig } from "./modelConfig";
import { TITLE_SYSTEM } from "./prompts";

/** Check whether the locally deployed model server is reachable. */
export async function pingServer(): Promise<{
  ok: boolean;
  latencyMs: number | null;
}> {
  const { url } = getModelConfig();
  const start = performance.now();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    await fetch(`${url}/v1/models`, { signal: controller.signal });
    clearTimeout(timeout);
    // any HTTP response means the server is up
    return { ok: true, latencyMs: Math.round(performance.now() - start) };
  } catch {
    return { ok: false, latencyMs: null };
  }
}

export async function sendMessage(
  message: string,
  history: { role: string; content: string }[],
  system: string,
  onToken: (token: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const { url, model } = getModelConfig();
  const response = await fetch(`${url}/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        ...history,
        { role: "user", content: message },
      ],
      stream: true,
    }),
  });

  if (!response.ok || !response.body) {
    throw new Error(`Chat request failed: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  // OpenAI-style SSE: lines of `data: {json}`, terminated by `data: [DONE]`
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") return;
      try {
        const token = JSON.parse(payload).choices?.[0]?.delta?.content;
        if (token) onToken(token);
      } catch {
        // incomplete JSON split across chunks — ignored, completed on next read
      }
    }
  }
}

/**
 * Ask the model for a short conversation title after the first exchange.
 * Best-effort: returns null on any failure so the caller keeps its fallback.
 */
export async function generateTitle(
  userMessage: string,
  aiReply: string,
): Promise<string | null> {
  const { url, model } = getModelConfig();
  try {
    const response = await fetch(`${url}/v1/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: TITLE_SYSTEM },
          {
            role: "user",
            content: `Learner: ${userMessage.slice(0, 300)}\n\nTutor: ${aiReply.slice(0, 300)}`,
          },
        ],
        stream: false,
        max_tokens: 24,
        temperature: 0.3,
      }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const raw: string = data.choices?.[0]?.message?.content ?? "";
    const title = raw
      .replace(/^\s*(titolo|title)\s*:\s*/i, "")
      .replace(/["«»""'\n]/g, "")
      .trim()
      .replace(/[.!?]+$/, "")
      .slice(0, 60)
      .trim();
    return title || null;
  } catch {
    return null;
  }
}
