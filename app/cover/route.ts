import { coverUrl } from "@/lib/books";

// Catalogue covers served from our own address: Vercel keeps a copy close to the reader and the
// phone keeps its own, so a slow catalogue is asked only once. Only the two catalogues are allowed.
export async function GET(request: Request) {
  const url = coverUrl(new URL(request.url).searchParams.get("u") ?? "");
  if (!url) return new Response(null, { status: 404 });
  const image = await fetch(url, { signal: AbortSignal.timeout(10000) }).catch(() => null);
  const type = image?.headers.get("content-type") ?? "";
  if (!image?.ok || !type.startsWith("image/")) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(image.body, {
    headers: { "Content-Type": type, "Cache-Control": "public, max-age=2592000, s-maxage=31536000" },
  });
}
