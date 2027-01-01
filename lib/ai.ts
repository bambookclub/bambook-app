import { getCloudflareContext } from "@opennextjs/cloudflare";
import { after } from "next/server";
import { alarm } from "@/lib/alarm";

type Runner = { run: (model: string, input: unknown) => Promise<unknown> };

/** Cloudflare's own AI, free up to a daily allowance. Null where the site runs without it. */
function binding(): Runner | null {
  try {
    return (getCloudflareContext().env as unknown as { AI?: Runner }).AI ?? null;
  } catch {
    return null;
  }
}
export const aiReady = () => binding() !== null;

/** Asks for an answer in JSON; null if the model gives nothing usable. */
export async function askJson(system: string, user: string): Promise<unknown> {
  const ai = binding();
  if (!ai) return null;
  try {
    const out = await ai.run("@cf/google/gemma-4-26b-a4b-it", {
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
      max_completion_tokens: 2500,
      chat_template_kwargs: { enable_thinking: false },
    }) as { response?: unknown; choices?: { message?: { content?: string } }[] };
    const answer = out.choices?.[0]?.message?.content ?? out.response;
    if (answer && typeof answer === "object") return answer;
    const text = String(answer ?? "");
    const from = text.search(/[[{]/), to = Math.max(text.lastIndexOf("}"), text.lastIndexOf("]"));
    return from >= 0 && to > from ? JSON.parse(text.slice(from, to + 1)) : null;
  } catch (e) {
    console.error("ai", String(e));
    after(alarm);
    return null;
  }
}
