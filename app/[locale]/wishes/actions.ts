"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { field, isId } from "@/lib/forms";
import { allowed } from "@/lib/limit";
import { requireUser } from "@/lib/session";

// The data layer decides who may do what: wishes are the owner's, a gift mark is a friend's.
async function context(form: FormData) {
  const ctx = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const friend = field(form, "friend", 36);
  return { ...ctx, id: isId(id) ? id : "", friend: isId(friend) ? friend : "" };
}

export async function addWish(form: FormData) {
  const { user, supabase, locale } = await context(form);
  const back = `/${locale}/wishes`;
  const title = field(form, "title", 300);
  if (!title) redirect(back);
  if (!(await allowed("WRITES", user.id))) redirect(`${back}?error=1`);
  const { error } = await supabase.from("wishes").insert({ title, author: field(form, "author", 200) || null, note: field(form, "note", 200) || null });
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
  redirect(back);
}

export async function editWish(form: FormData) {
  const { user, supabase, locale, id } = await context(form);
  const back = `/${locale}/wishes`;
  const title = field(form, "title", 300);
  if (!id || !title) redirect(back);
  if (!(await allowed("WRITES", user.id))) redirect(`${back}?error=1`);
  const { error } = await supabase.from("wishes").update({ title, author: field(form, "author", 200) || null, note: field(form, "note", 200) || null }).eq("id", id);
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
}

/** From a book page: the same title and author go to the wishlist. */
export async function wishBook(form: FormData) {
  const { supabase, locale, id } = await context(form);
  const { data: book } = await supabase.from("books").select("title, author").eq("id", id).maybeSingle();
  if (!book) redirect(`/${locale}/books`);
  const { error } = await supabase.from("wishes").insert({ title: book.title, author: book.author?.slice(0, 200) ?? null });
  redirect(error ? `/${locale}/books/${id}?error=1` : `/${locale}/wishes`);
}

export async function removeWish(form: FormData) {
  const { supabase, locale, id } = await context(form);
  if (id) await supabase.from("wishes").delete().eq("id", id);
  revalidatePath(`/${locale}/wishes`);
}

export async function giveWish(form: FormData) {
  const { supabase, locale, id, friend } = await context(form);
  // Refused if somebody else was faster: the page then shows that it is taken.
  if (id) await supabase.from("gifts").insert({ wish_id: id });
  revalidatePath(`/${locale}/friends/${friend}/wishes`);
}

export async function ungiveWish(form: FormData) {
  const { supabase, locale, id, friend } = await context(form);
  if (id) await supabase.from("gifts").delete().eq("wish_id", id);
  revalidatePath(`/${locale}/friends/${friend}/wishes`);
}
