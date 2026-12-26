import type { createClient } from "@/lib/supabase/server";
import type { Mark } from "./pace";

type Client = Awaited<ReturnType<typeof createClient>>;

/** The signed-in reader's marks, for one book or for all of them, oldest first. */
export async function marks(supabase: Client, book?: string) {
  const all = supabase.from("reading_log").select("book_id, day, pos, total, unit, fresh").order("day", { ascending: true });
  const { data, error } = await (book ? all.eq("book_id", book) : all);
  return error ? null : ((data ?? []) as Mark[]);
}

/** A finished book was read to its end: count the last stretch, when the reader had been counting. */
export async function markEnd(supabase: Client, book: string, day: string) {
  const last = (await marks(supabase, book))?.at(-1);
  // Never before the latest mark, which carries the date of the reader's own clock.
  if (last && last.pos < last.total)
    await supabase.from("reading_log").upsert({ book_id: book, day: day > last.day ? day : last.day, pos: last.total, total: last.total, unit: last.unit }, { onConflict: "book_id,day" });
}
