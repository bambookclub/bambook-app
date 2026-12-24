import { coverUrl } from "@/lib/books";
import { requireUser } from "@/lib/session";

// The share picture is drawn in the browser, which may only read images from our own address.
export async function GET(_: Request, { params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id, locale } = await params;
  const { supabase } = await requireUser(locale);
  const { data: book } = await supabase.from("books").select("cover").eq("id", id).maybeSingle();
  // Only the two catalogues can be asked, and for the larger picture.
  const url = coverUrl(book?.cover ?? "")?.replace(/-M\.jpg$/, "-L.jpg").replace("zoom=5", "zoom=1").replace("&edge=curl", "");
  if (!url) return new Response(null, { status: 404 });
  const image = await fetch(url, { signal: AbortSignal.timeout(6000) }).catch(() => null);
  const type = image?.headers.get("content-type") ?? "";
  if (!image?.ok || !type.startsWith("image/")) return new Response(null, { status: 404 });
  return new Response(image.body, { headers: { "Content-Type": type, "Cache-Control": "private, max-age=86400" } });
}
