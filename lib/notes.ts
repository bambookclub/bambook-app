import type { SupabaseClient } from "@supabase/supabase-js";

/** How many notes and quotes each of the person's books has. Row Level Security keeps other people's out. */
export async function noteCounts(supabase: SupabaseClient) {
  const counts = new Map<string, number>();
  const { data } = await supabase.from("notes").select("book_id");
  for (const { book_id } of (data ?? []) as { book_id: string }[]) counts.set(book_id, (counts.get(book_id) ?? 0) + 1);
  return counts;
}

export const notesTitle = { uk: "Нотатки та цитати", pl: "Notatki i cytaty", en: "Notes and quotes", ru: "Заметки и цитаты", de: "Notizen und Zitate", fr: "Notes et citations" } as const;
