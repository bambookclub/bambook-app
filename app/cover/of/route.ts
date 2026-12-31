import { bestBook, bookOrder, isBook } from "@/lib/best";
import { ownCover } from "@/lib/books";
import { isLocale } from "@/lib/i18n";

const empty = Uint8Array.from(atob("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"), (c) => c.charCodeAt(0));

// The cover of one book from the top lists. Only those books can be asked for, and the answer is
// kept, so the catalogues are asked once for everybody.
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const key = query.get("b") ?? "";
  const locale = query.get("l") ?? "";
  if (!isBook(key) || !isLocale(locale)) return new Response(null, { status: 404 });
  const edge = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const kept = await edge?.match(request.url).catch(() => undefined);
  if (kept) return new Response(kept.body, kept);
  // Only the reader's language: another language's picture is worse than the plain cover with the title.
  const found = await ownCover(bestBook(key, locale), bestBook(key, "en"), locale, bookOrder.filter((l) => l !== locale).map((l) => bestBook(key, l).title)).catch(() => null);
  // No cover found: an empty picture, so the plain cover with the title shows through.
  if (!found) return new Response(empty, { headers: { "Content-Type": "image/gif", "Cache-Control": "public, max-age=3600" } });
  const answer = new Response(null, { status: 302, headers: { Location: `/cover?u=${encodeURIComponent(found)}`, "Cache-Control": "public, max-age=604800, s-maxage=604800" } });
  await edge?.put(request.url, answer.clone()).catch(() => {});
  return answer;
}
