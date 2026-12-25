import { coverUrl } from "@/lib/books";

// Catalogue covers served from our own address: Cloudflare keeps a copy close to the reader and the
// phone keeps its own, so a slow catalogue is asked only once. Only the two catalogues are allowed.
export async function GET(request: Request) {
  const url = coverUrl(new URL(request.url).searchParams.get("u") ?? "");
  if (!url) return new Response(null, { status: 404 });
  // Kept on Cloudflare close to the reader, so the catalogue is asked once for everybody.
  const edge = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const kept = await edge?.match(request.url).catch(() => undefined);
  if (kept) return new Response(kept.body, kept);
  const image = await fetch(url, { signal: AbortSignal.timeout(10000) }).catch(() => null);
  const type = image?.headers.get("content-type") ?? "";
  if (!image?.ok || !type.startsWith("image/")) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  const answer = new Response(await image.arrayBuffer(), {
    headers: { "Content-Type": type, "Cache-Control": "public, max-age=2592000, s-maxage=31536000" },
  });
  await edge?.put(request.url, answer.clone()).catch(() => {});
  return answer;
}
