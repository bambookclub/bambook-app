"use server";

import { isGenre } from "@/lib/genres";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ratings, statuses, type Status } from "@/lib/diary";
import { coverUrl, legalUrl, findPages } from "@/lib/books";
import { alarm } from "@/lib/alarm";
import { lookUp } from "@/lib/lookup";
import { sameBook } from "@/lib/same";
import { markEnd, marks } from "@/lib/marks";
import { logDay, hundredths } from "@/lib/pace";
import { requireUser } from "@/lib/session";

// Row Level Security limits every query below to the signed-in user's own rows.
const field = (form: FormData, name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
const pageCount = (v: string) => (/^\d{1,5}$/.test(v) && Number(v) >= 1 && Number(v) <= 20000 ? Number(v) : null);
const toStatus = (value: string): Status => ((statuses as readonly string[]).includes(value) ? (value as Status) : "planned");

/** The ticked books, read back from the form. Anything that is not a list of objects counts as nothing. */
function ticked(value: FormDataEntryValue | null) {
  let list: unknown = [];
  try { list = JSON.parse(String(value ?? "[]")); } catch {}
  const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
  return (Array.isArray(list) ? list : []).slice(0, 13).map((b) => ({
    title: text(b?.title, 300), author: text(b?.author, 200), isbn: text(b?.isbn, 13), url: text(b?.url, 1000), cover: text(b?.cover, 1000), rating: Number(b?.rating),
  })).filter((b) => b.title);
}

/** The chosen year and month of reading. A past period is kept as its last day, so this year's counts stay true. */
function readOn(year: string, was: string | null, today: string, month = "") {
  const y = Number(year), m = Number(month);
  if (!Number.isInteger(y) || y < 1950 || y > Number(today.slice(0, 4))) return was ?? today;
  if (Number.isInteger(m) && m >= 1 && m <= 12) {
    const prefix = `${year}-${String(m).padStart(2, "0")}`;
    if (was?.startsWith(prefix)) return was;
    // A month still ahead cannot have been read yet: today is the latest possible.
    return prefix >= today.slice(0, 7) ? today : `${prefix}-${new Date(Date.UTC(y, m, 0)).getUTCDate()}`;
  }
  if (was?.startsWith(year)) return was;
  return year === today.slice(0, 4) ? today : `${year}-12-31`;
}

export async function addBook(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const chosen = ticked(form.get("books"));
  if (!chosen.length) redirect(`/${locale}/books/add`);
  const status = toStatus(field(form, "status", 10));
  const rating = Number(form.get("rating"));
  // A finished book always comes with a rating: one from the form, or each of several with its own.
  const given = (b: { rating: number }) => (chosen.length > 1 ? b.rating : rating);
  if (status === "finished" && !chosen.every((b) => ratings.includes(given(b)))) redirect(`/${locale}/books?error=1`);
  const starsFor = (b: { rating: number }) => (status === "finished" ? given(b) : null);
  // The same book twice only splits its rating and notes: leave out what is already there.
  const { data: mine } = await supabase.from("books").select("id, title, author, status");
  // A book that was only offered in "Swap" moves into the diary instead of being listed twice.
  for (const m of mine?.filter((m) => m.status === "owned" && chosen.some((b) => sameBook(m, b))) ?? []) {
    const stars = starsFor(chosen.find((b) => sameBook(m, b))!);
    const day = new Date().toISOString().slice(0, 10);
    const { error } = await supabase.from("books").update({ status, rating: stars, started_on: status === "reading" ? day : null, finished_on: status === "finished" ? day : null }).eq("id", m.id);
    if (error) redirect(`/${locale}/books?error=1`);
    m.status = status;
    if (chosen.length === 1) redirect(status === "finished" ? `/${locale}/books/${m.id}/card` : `/${locale}/books?tab=${status}`);
  }
  const fresh = chosen.filter((b, i) => !mine?.some((m) => sameBook(m, b)) && chosen.findIndex((c) => sameBook(c, b)) === i);
  if (!fresh.length) redirect(`/${locale}/books/${mine!.find((m) => sameBook(m, chosen[0]))!.id}`);
  const today = new Date().toISOString().slice(0, 10);
  const rows = await Promise.all(fresh.map(async (b) => {
    // Several books at once: the shelf looks for the missing covers afterwards, so nobody waits.
    const cover = coverUrl(b.cover) ?? (fresh.length === 1 ? await lookUp(b.title, b.author || null, locale) : null);
    return {
      title: b.title,
      author: b.author || null,
      isbn: b.isbn || null,
      legal_url: legalUrl(b.url),
      cover,
      status,
      rating: starsFor(b),
      started_on: status === "reading" ? today : null,
      finished_on: status === "finished" ? today : null,
    };
  }));
  const { data: added, error } = await supabase.from("books").insert(rows).select("id");
  if (error) redirect(`/${locale}/books?error=1`);
  redirect(status === "finished" && added.length === 1 ? `/${locale}/books/${added[0].id}/card` : `/${locale}/books?tab=${status}`);
}

/** "Finished it" on the shelf: the rating window sends the book here. */
export async function finishBook(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const rating = Number(form.get("rating"));
  if (!ratings.includes(rating)) redirect(`/${locale}/books?error=1`);
  const { error } = await supabase
    .from("books")
    .update({ status: "finished", rating, finished_on: new Date().toISOString().slice(0, 10) })
    .eq("id", id);
  if (error) redirect(`/${locale}/books?error=1`);
  await markEnd(supabase, id, new Date().toISOString().slice(0, 10));
  redirect(`/${locale}/books/${id}/card`);
}

/** A cover for a book saved without one, or null when the catalogues have none. */

/** Called by the shelf itself for books that still have no cover. */
export async function findCovers(locale: string, ids: string[]) {
  const { supabase, locale: lang } = await requireUser(String(locale));
  const wanted = (Array.isArray(ids) ? ids : []).map(String).slice(0, 12);
  const { data } = await supabase.from("books").select("id, title, author").is("cover", null).in("id", wanted);
  let found = 0;
  await Promise.all(
    (data ?? []).map(async (b) => {
      const cover = await lookUp(b.title, b.author, lang);
      if (cover && !(await supabase.from("books").update({ cover }).eq("id", b.id)).error) found++;
    }),
  );
  if (found) revalidatePath(`/${lang}/books`);
}

/** Called by the year's page for finished books whose length is not known yet. */
export async function findPageCounts(locale: string, ids: string[]) {
  const { supabase, locale: lang } = await requireUser(String(locale));
  const wanted = (Array.isArray(ids) ? ids : []).map(String).slice(0, 12);
  const { data } = await supabase.from("books").select("id, title, author, isbn").is("pages", null).in("id", wanted);
  let found = 0;
  await Promise.all(
    (data ?? []).map(async (b) => {
      try {
        const pages = await findPages(b.title, b.author, b.isbn);
        if (pages && !(await supabase.from("books").update({ pages }).eq("id", b.id)).error) found++;
      } catch (error) {
        console.error("page count", String(error));
        await alarm();
      }
    }),
  );
  if (found) revalidatePath(`/${lang}/year`);
}

/** A photo of the reader's own copy. False when it could not be saved. */
export async function savePhoto(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const data = String(form.get("data") ?? "");
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data) || data.length > 90000) return false;
  const { error } = await supabase.from("book_photos").upsert({ book_id: id, data, updated_at: new Date().toISOString() });
  if (error) return false;
  revalidatePath(`/${locale}/books`, "layout");
  return true;
}

export async function updateBook(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const status = toStatus(field(form, "status", 10));
  const rating = Number(form.get("rating"));
  const today = new Date().toISOString().slice(0, 10);
  const { data: book } = await supabase.from("books").select("*").eq("id", id).single();
  if (!book) redirect(`/${locale}/books`);
  if (status === "finished" && !ratings.includes(rating)) redirect(`/${locale}/books/${id}?rate=1`);
  const { error } = await supabase
    .from("books")
    .update({
      status,
      rating: ratings.includes(rating) ? rating : (form.has("rating") ? null : book.rating),
      started_on: status === "reading" ? (book.started_on ?? today) : book.started_on,
      finished_on: status === "finished" ? readOn(field(form, "year", 4), book.finished_on, today, field(form, "month", 2)) : null,
      // The reader's own number; an emptied field lets the catalogues be asked again.
      ...("pages" in book && form.has("pages") && { pages: pageCount(field(form, "pages", 5)) }),
      // Only when the database has the column and the list was on the page.
      ...("genre" in book && form.has("genre") && { genre: isGenre(field(form, "genre", 12)) ? field(form, "genre", 12) : null }),
    })
    .eq("id", id);
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  if (status === "finished" && book.status === "reading") await markEnd(supabase, id, today);
  redirect(`/${locale}/books/${id}`);
}

/** A misprint in the title or the author, put right by the reader. The copies in a review or a swap offer follow. */
export async function renameBook(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const title = field(form, "title", 300);
  const author = field(form, "author", 200) || null;
  if (!title) redirect(`/${locale}/books/${id}?error=1`);
  const { error } = await supabase.from("books").update({ title, author }).eq("id", id);
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  await supabase.from("reviews").update({ title, author }).eq("book_id", id);
  await supabase.from("offers").update({ title, author }).eq("book_id", id);
  revalidatePath(`/${locale}/books`, "layout");
  redirect(`/${locale}/books/${id}`);
}

/** Where the reader stopped today. A second mark on the same day replaces the first. */
export async function logReading(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const unit = field(form, "unit", 7) === "percent" ? "percent" : "page";
  const before = (await marks(supabase, id)) ?? [];
  const last = before.at(-1);
  const day = logDay(field(form, "day", 10));
  const total = unit === "percent" ? 100 : Math.round(Number(form.get("total")) || (last?.unit === "page" ? last.total : 0));
  const stop = Number(String(form.get("pos") ?? "").replace(",", "."));
  const pos = unit === "percent" ? hundredths(stop) : Math.round(stop);
  if (!(total >= 1 && total <= 10000 && pos >= 0 && pos <= total)) redirect(`/${locale}/books/${id}?error=1`);
  const { error } = await supabase.from("reading_log")
    .upsert({
      book_id: id, day, pos, total, unit,
      // Only the book's very first day can be its beginning.
      ...(!before.some((m) => m.day < day) && { fresh: form.get("fresh") === "on" }),
    }, { onConflict: "book_id,day" });
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  revalidatePath(`/${locale}/books/${id}`);
}

/** Adds what the reading timer counted to the book. */
export async function saveMinutes(lang: string, id: string, minutes: number) {
  const { supabase } = await requireUser(String(lang).slice(0, 2));
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) return false;
  const book = (await supabase.from("books").select("minutes").eq("id", String(id).slice(0, 36)).maybeSingle()).data;
  if (!book) return false;
  const { error } = await supabase.from("books").update({ minutes: Number(book.minutes) + minutes }).eq("id", String(id).slice(0, 36));
  if (error) return false;
  revalidatePath(`/${lang}/books/${id}`);
  return true;
}

/** One year or genre for all the ticked books. */
export async function editMany(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const ids = form.getAll("id").map(String).filter((id) => /^[0-9a-f-]{36}$/.test(id)).slice(0, 200);
  if (!ids.length) return;
  const today = new Date().toISOString().slice(0, 10);
  const year = field(form, "year", 4);
  const month = field(form, "month", 2);
  const genre = field(form, "genre", 12);
  const failed: unknown[] = [];
  if (year || month) {
    const { data } = await supabase.from("books").select("id, finished_on").eq("status", "finished").in("id", ids);
    // Books that get the same date are saved together; one already in the chosen period keeps its day.
    const moves = new Map<string, string[]>();
    for (const b of data ?? []) {
      const day = readOn(year || (b.finished_on?.slice(0, 4) ?? today.slice(0, 4)), b.finished_on, today, month);
      if (day !== b.finished_on) moves.set(day, [...(moves.get(day) ?? []), b.id]);
    }
    for (const [day, list] of moves) failed.push((await supabase.from("books").update({ finished_on: day }).in("id", list)).error);
  }
  if (isGenre(genre)) failed.push((await supabase.from("books").update({ genre }).in("id", ids)).error);
  if (failed.some(Boolean)) redirect(`/${locale}/books?error=1`);
  revalidatePath(`/${locale}/books`);
}

export async function saveGoal(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const goal = Math.min(999, Math.max(0, Math.round(Number(form.get("goal")) || 0)));
  const { error } = await supabase.auth.updateUser({ data: { bb_goal: goal } });
  if (error) redirect(`/${locale}/books?error=1`);
  revalidatePath(`/${locale}/reading`);
}

export async function deleteBook(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const { error } = await supabase.from("books").delete().eq("id", id);
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  // Forget the pages the phone remembers, so «back» does not show the book again.
  revalidatePath("/", "layout");
  redirect(`/${locale}/books`);
}

export async function addNote(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const body = field(form, "body", 5000);
  if (!body) redirect(`/${locale}/books/${id}`);
  const kind = field(form, "kind", 5) === "quote" ? "quote" : "note";
  const { error } = await supabase.from("notes").insert({ book_id: id, kind, body });
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  revalidatePath(`/${locale}/books/${id}`);
}

export async function deleteNote(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const { error } = await supabase.from("notes").delete().eq("id", field(form, "note", 36));
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  revalidatePath(`/${locale}/books/${id}`);
}

/** One book kept from everyone: friends' view, shared counts, ratings and reviews. */
export async function updateNote(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const body = field(form, "body", 5000);
  if (body) {
    const { error } = await supabase.from("notes").update({ body }).eq("id", field(form, "note", 36));
    if (error) redirect(`/${locale}/books/${id}?error=1`);
  }
  revalidatePath(`/${locale}/books/${id}`);
}

export async function removePhoto(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const { error } = await supabase.from("book_photos").delete().eq("book_id", id);
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  revalidatePath(`/${locale}/books`, "layout");
}

/** A clock left running counts too much: the reader sets the total. */
export async function setMinutes(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const minutes = Number(field(form, "minutes", 6) || 0);
  if (!Number.isInteger(minutes) || minutes < 0 || minutes > 100000) redirect(`/${locale}/books/${id}?error=1`);
  const { error } = await supabase.from("books").update({ minutes }).eq("id", id);
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  revalidatePath(`/${locale}/books/${id}`);
}

export async function deleteMark(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const { error } = await supabase.from("reading_log").delete().eq("book_id", id).eq("day", field(form, "day", 10));
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  revalidatePath(`/${locale}/books/${id}`);
}

export async function setHidden(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const id = field(form, "id", 36);
  const { error } = await supabase.from("books").update({ hidden: form.get("hidden") === "yes" }).eq("id", id);
  if (error) redirect(`/${locale}/books/${id}?error=1`);
  revalidatePath(`/${locale}/books/${id}`);
}

/** The "it is fixed" message has been read. */
export async function seenFixed(form: FormData) {
  const { supabase, user, locale } = await requireUser(String(form.get("locale")));
  await supabase.from("page_errors").delete().eq("user_id", user.id);
  revalidatePath(`/${locale}/books`);
  redirect(`/${locale}/books`);
}
