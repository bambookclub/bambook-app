import { isId } from "@/lib/forms";
import { requireUser } from "@/lib/session";

// Row Level Security: the photo is served only to someone who can see the offer.
export async function GET(_: Request, { params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id, locale } = await params;
  const { supabase } = await requireUser(locale);
  const { data } = isId(id) ? await supabase.from("offer_photos").select("data").eq("book_id", id).maybeSingle() : { data: null };
  if (!data) return new Response(null, { status: 404 });
  return new Response(Buffer.from(data.data.split(",")[1], "base64"), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600" },
  });
}
