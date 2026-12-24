"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { coverUrl, mend } from "@/lib/books";
import { field, isId } from "@/lib/forms";
import { requireUser } from "@/lib/session";
import { kinds, type Kind } from "@/lib/swap";

// Row Level Security keeps every write to the signed-in person's own rows.
export async function saveOffer(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "book", 36);
  const kind = field(form, "kind", 4) as Kind;
  const back = `/${locale}/swap`;
  if (!isId(id) || !kinds.includes(kind)) redirect(`${back}?error=1`);
  const { data: book } = await supabase.from("books").select("id, title, author, cover").eq("id", id).maybeSingle();
  if (!book) redirect(`${back}?error=1`);
  const { error } = await supabase.from("offers").upsert({
    book_id: book.id,
    kind,
    price: (kind === "sell" && field(form, "price", 20)) || null,
    contact: field(form, "contact", 100) || null,
    title: book.title,
    author: book.author ? mend(book.author) : null,
    cover: book.cover ? coverUrl(book.cover) : null,
  }, { onConflict: "book_id" });
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
  redirect(`${back}?tab=mine`);
}

export async function removeOffer(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "book", 36);
  const { error } = isId(id) ? await supabase.from("offers").delete().eq("book_id", id) : { error: true };
  if (error) redirect(`/${locale}/swap?error=1`);
  revalidatePath(`/${locale}/swap`);
  redirect(`/${locale}/swap?tab=mine`);
}
