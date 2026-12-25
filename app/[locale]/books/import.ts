"use server";

import { redirect } from "next/navigation";
import type { Imported } from "@/lib/csv";
import { field } from "@/lib/forms";
import { sameBook } from "@/lib/same";
import { requireUser } from "@/lib/session";

const statuses = ["finished", "reading", "planned", "dropped"];

/** Books read from the reader's file. Whatever is already on the shelf is left as it is. */
export async function importBooks(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  let sent: Imported[] = [];
  try {
    sent = (JSON.parse(String(form.get("books"))) as Imported[]).slice(0, 1000);
  } catch {
    redirect(`/${locale}/books?error=1`);
  }
  const { data: mine, error: failed } = await supabase.from("books").select("title, author");
  if (failed) redirect(`/${locale}/books?error=1`);
  const known = [...(mine ?? [])] as { title: string; author: string | null }[];
  const rows = [];
  for (const b of sent) {
    const title = String(b?.title ?? "").trim().slice(0, 300);
    const author = String(b?.author ?? "").trim().slice(0, 300) || null;
    if (!title || known.some((k) => sameBook(k, { title, author }))) continue;
    known.push({ title, author });
    const rating = Number(b.rating);
    rows.push({
      title, author,
      status: statuses.includes(b.status) ? b.status : "finished",
      rating: rating >= 0.5 && rating <= 5 && Number.isInteger(rating * 2) ? rating : null,
      finished_on: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(b.finished_on ?? "") ? b.finished_on : null,
    });
  }
  if (rows.length && (await supabase.from("books").insert(rows)).error) redirect(`/${locale}/books?error=1`);
  redirect(`/${locale}/books?added=${rows.length}`);
}
