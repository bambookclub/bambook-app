import type { SupabaseClient } from "@supabase/supabase-js";

type Book = { id: string; cover?: string | null };

/** Books with the reader's own cover photo show it instead of the catalogue one. */
export async function withPhotos<T extends Book>(supabase: SupabaseClient, locale: string, books: T[]) {
  const { data } = await supabase.from("book_photos").select("book_id, updated_at").in("book_id", books.map((b) => b.id));
  const own = new Map((data ?? []).map((p) => [p.book_id, Date.parse(p.updated_at)]));
  // The time in the address makes the phone fetch a new photo after a retake.
  return books.map((b) => (own.has(b.id) ? { ...b, cover: `/${locale}/books/${b.id}/photo?v=${own.get(b.id)}`, ownPhoto: true } : { ...b, ownPhoto: false }));
}
