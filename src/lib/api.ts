export const API_URL = "http://localhost:8000";

/** Check whether the locally deployed model server is reachable. */
export async function pingServer(): Promise<{
  ok: boolean;
  latencyMs: number | null;
}> {
  const start = performance.now();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const response = await fetch(`${API_URL}/conversations`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return {
      ok: response.ok,
      latencyMs: Math.round(performance.now() - start),
    };
  } catch {
    return { ok: false, latencyMs: null };
  }
}

export async function createConversation(
  title: string = "New Conversation",
): Promise<{ id: number; title: string }> {
  const response = await fetch(`${API_URL}/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  return response.json();
}

export async function getConversations(): Promise<
  { id: number; title: string; created_at: string }[]
> {
  const response = await fetch(`${API_URL}/conversations`);
  return response.json();
}

export async function getConversation(id: number): Promise<{
  id: number;
  title: string;
  messages: { role: string; content: string }[];
}> {
  const response = await fetch(`${API_URL}/conversations/${id}`);
  return response.json();
}

export async function deleteConversation(id: number): Promise<void> {
  await fetch(`${API_URL}/conversations/${id}`, { method: "DELETE" });
}

export async function sendMessage(
  message: string,
  conversationId: number,
  history: { role: string; content: string }[],
  onToken: (token: string) => void,
): Promise<void> {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, conversation_id: conversationId, history }),
  });

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    onToken(decoder.decode(value));
  }
}
