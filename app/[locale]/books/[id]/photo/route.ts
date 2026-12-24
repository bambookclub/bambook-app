import { requireUser } from "@/lib/session";

// Row Level Security: a reader can only fetch their own photo.
export async function GET(_: Request, { params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id, locale } = await params;
  const { supabase } = await requireUser(locale);
  const { data } = await supabase.from("book_photos").select("data").eq("book_id", id).maybeSingle();
  if (!data) return new Response(null, { status: 404 });
  return new Response(Buffer.from(data.data.split(",")[1], "base64"), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=31536000, immutable" },
  });
}
