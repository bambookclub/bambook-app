"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { coverUrl, mend } from "@/lib/books";
import { field, isId } from "@/lib/forms";
import { lookUp } from "@/lib/lookup";
import { sameBook } from "@/lib/same";
import { notify } from "@/lib/push";
import { allowed } from "@/lib/limit";
import { requireUser } from "@/lib/session";
import { countries } from "@/lib/profile";
import { conditions, kinds, langs, type Kind } from "@/lib/swap";

// Row Level Security keeps every write to the signed-in person's own rows.
export async function saveOffer(form: FormData) {
  const { supabase, user, locale } = await requireUser(field(form, "locale", 2));
  if (!(await allowed("WRITES", user.id))) redirect(`/${locale}/swap?error=1`);
  let id = field(form, "book", 36);
  const kind = field(form, "kind", 4) as Kind;
  const back = `/${locale}/swap`;
  const lang = field(form, "lang", 5);
  const country = field(form, "country", 2);
  const title = field(form, "title", 300);
  if (!(isId(id) || (id === "new" && title)) || !kinds.includes(kind) || !(langs as readonly string[]).includes(lang) || !countries.includes(country)) redirect(`${back}?error=1`);
  const { data: me } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  if (!me) redirect(`${back}?error=1`);
  if (id === "new") {
    const author = field(form, "author", 300) || null;
    const { data: mine } = await supabase.from("books").select("id, title, author");
    const known = mine?.find((m) => sameBook(m, { title, author }));
    const added = known ? null : await supabase.from("books").insert({ title, author, status: "owned", cover: await lookUp(title, author, locale) }).select("id").single();
    id = known?.id ?? added?.data?.id ?? "";
  }
  const { data: book } = await supabase.from("books").select("id, title, author, cover").eq("id", id).maybeSingle();
  if (!book) redirect(`${back}?error=1`);
  const { data: before } = await supabase.from("offers").select("book_id").eq("book_id", book.id).maybeSingle();
  const { error } = await supabase.from("offers").upsert({
    name: me.display_name,
    lang,
    country,
    city: field(form, "city", 60) || null,
    everyone: form.get("everyone") === "yes",
    condition: (conditions as readonly string[]).includes(field(form, "condition", 8)) ? field(form, "condition", 8) : "good",
    note: field(form, "note", 200) || null,
    book_id: book.id,
    kind,
    price: (kind === "sell" && field(form, "price", 20)) || null,
    title: book.title,
    author: book.author ? mend(book.author) : null,
    cover: book.cover ? coverUrl(book.cover) : null,
  }, { onConflict: "book_id" });
  if (error) redirect(`${back}?error=1`);
  const contact = field(form, "contact", 100);
  const photo = String(form.get("photo") ?? "");
  const kept = await Promise.all([
    contact ? supabase.from("offer_contacts").upsert({ book_id: book.id, contact }, { onConflict: "book_id" }) : null,
    photo.length <= 90000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo)
      ? supabase.from("offer_photos").upsert({ book_id: book.id, data: photo }, { onConflict: "book_id" }) : null,
  ]);
  if (kept.some((r) => r?.error)) redirect(`${back}?error=1`);
  if (!before) await notify(supabase, "push_targets_wanted", { p_book: book.id }, "wanted", "/swap", book.title);
  revalidatePath(back);
  redirect(`${back}?tab=mine`);
}

export async function reserveOffer(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "book", 36);
  const { error } = isId(id) ? await supabase.from("offers").update({ reserved: form.get("yes") === "yes" }).eq("book_id", id) : { error: true };
  if (error) redirect(`/${locale}/swap?tab=mine&error=1`);
  revalidatePath(`/${locale}/swap`);
  redirect(`/${locale}/swap?tab=mine`);
}

/** The book has been handed over, or is no longer offered: the offer goes, with its photo and talks. The diary keeps the book. */
export async function removeOffer(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "book", 36);
  const { error } = isId(id) ? await supabase.from("offers").delete().eq("book_id", id) : { error: true };
  if (error) redirect(`/${locale}/swap?error=1`);
  // A book that was here only to be offered leaves with its offer.
  await supabase.from("books").delete().eq("id", id).eq("status", "owned");
  revalidatePath(`/${locale}/swap`);
  redirect(`/${locale}/swap?tab=mine`);
}

/** Opens the talk about a book: the request is made once, then both people write there. */
export async function askFor(form: FormData) {
  const { supabase, user, locale } = await requireUser(field(form, "locale", 2));
  if (!(await allowed("WRITES", user.id))) redirect(`/${locale}/swap?error=1`);
  const id = field(form, "book", 36);
  const { data: me } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  if (!isId(id) || !me) redirect(`/${locale}/swap?error=1`);
  const { error } = await supabase.from("offer_requests").insert({ book_id: id, name: me.display_name });
  if (error && error.code !== "23505") redirect(`/${locale}/swap?error=1`); // 23505: already asked
  if (!error) await notify(supabase, "push_targets_chat", { p_book: id, p_from: user.id }, "request", "/swap?tab=mine");
  redirect(`/${locale}/swap/chat/${id}/${user.id}`);
}

export async function sendMessage(form: FormData) {
  const { user, supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "book", 36);
  const from = field(form, "from", 36);
  const body = field(form, "body", 1000);
  if (!isId(id) || !isId(from)) redirect(`/${locale}/swap?error=1`);
  const back = `/${locale}/swap/chat/${id}/${from}`;
  if (body) {
    if (!(await allowed("WRITES", user.id))) redirect(`${back}?error=1`);
    const { error } = await supabase.from("offer_messages").insert({ book_id: id, from_id: from, body });
    if (error) redirect(`${back}?error=1`);
    await notify(supabase, "push_targets_chat", { p_book: id, p_from: from }, "message", `/swap/chat/${id}/${from}`);
  }
  revalidatePath(back);
}

/** The owner's answer: share the contact, or remove the request. */
export async function answerRequest(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "book", 36);
  const from = field(form, "from", 36);
  if (!isId(id) || !isId(from)) redirect(`/${locale}/swap?error=1`);
  const requests = supabase.from("offer_requests");
  const { error } = form.get("yes") === "yes"
    ? await requests.update({ accepted: true }).eq("book_id", id).eq("from_id", from)
    : await requests.delete().eq("book_id", id).eq("from_id", from);
  if (error) redirect(`/${locale}/swap?tab=mine&error=1`);
  revalidatePath(`/${locale}/swap`);
  redirect(`/${locale}/swap?tab=mine`);
}
