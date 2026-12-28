import { getCloudflareContext } from "@opennextjs/cloudflare";

/** False when `key` has asked too often in the last minute. Without the counter nothing is refused. */
export async function allowed(name: "WRITES" | "SEARCH" | "CODES", key: string) {
  try {
    const counter = (getCloudflareContext().env as unknown as Record<string, { limit: (o: { key: string }) => Promise<{ success: boolean }> } | undefined>)[name];
    return counter ? (await counter.limit({ key })).success : true;
  } catch {
    return true;
  }
}
