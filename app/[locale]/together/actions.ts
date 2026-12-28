"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { field, isId } from "@/lib/forms";
import { requireUser } from "@/lib/session";

// Row Level Security keeps every write to the signed-in person's own rows.
export async function setSharing(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const asked = field(form, "what", 7);
  const what = asked === "ratings" ? asked : "counts";
  const back = `/${locale}/${what === "ratings" ? "books/top" : "friends"}`;
  const on = form.get("on") === "yes";
  const { error } = await supabase.from("sharing").upsert({ [what as "counts"]: on }, { onConflict: "user_id" });
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
  revalidatePath(`/${locale}/profile`);
}

export async function setSimilar(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const answer = field(form, "answer", 3);
  const back = `/${locale}/similar`;
  if (answer !== "yes" && answer !== "no") redirect(back);
  const { error } = await supabase.from("sharing").upsert({ similar: answer === "yes" }, { onConflict: "user_id" });
  if (error) redirect(`/${locale}/similar?error=1`);
  revalidatePath(back);
}

/** A title seen on another reader's list goes to the caller's own "want to read". */
export async function wantBook(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const back = `/${locale}/similar`;
  const title = field(form, "title", 300);
  if (!title) redirect(back);
  const cover = field(form, "cover", 1000);
  const { error } = await supabase.from("books").insert({ title, author: field(form, "author", 300) || null, cover: /^https:\/\/(covers\.openlibrary\.org|books\.google\.com)\//.test(cover) ? cover : null });
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
}

export async function setShelf(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const shelf = field(form, "shelf", 7);
  const back = `/${locale}/friends`;
  if (shelf !== "all" && shelf !== "friends" && shelf !== "private") redirect(back);
  const { error } = await supabase.from("sharing").upsert({ shelf }, { onConflict: "user_id" });
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
}

export async function saveReview(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "book", 36);
  if (!isId(id)) redirect(`/${locale}/books`);
  const body = field(form, "body", 1000);
  const { data: book } = await supabase.from("books").select("title, author").eq("id", id).maybeSingle();
  if (!book) redirect(`/${locale}/books`);
  const { error } = body && form.get("remove") !== "yes"
    ? await supabase.from("reviews").upsert({ book_id: id, title: book.title, author: book.author, body }, { onConflict: "book_id" })
    : await supabase.from("reviews").delete().eq("book_id", id);
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  revalidatePath(`/${locale}/books/${id}`);
}
