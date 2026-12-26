"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { field, isId } from "@/lib/forms";
import { allowed } from "@/lib/limit";
import { notify } from "@/lib/push";
import { marks } from "@/lib/reactions";
import { requireMember } from "@/lib/session";

export async function react(form: FormData) {
  const { supabase, user, locale } = await requireMember(field(form, "locale", 2));
  const book = field(form, "book", 36), friend = field(form, "friend", 36);
  const back = `/${locale}/friends/${friend}`;
  const picked = field(form, "mark", 4);
  const mark = marks.includes(picked) ? picked : null;
  const body = field(form, "body", 300) || null;
  if (!isId(book) || !isId(friend) || (!mark && !body)) redirect(back);
  if (!(await allowed("WRITES", user.id))) redirect(back);
  const { error } = await supabase.from("reactions").upsert({ book_id: book, from_id: user.id, mark, body }, { onConflict: "book_id,from_id" });
  if (!error) await notify(supabase, "push_targets_reaction", { p_book: book }, "reaction", `/books/${book}`);
  revalidatePath(back);
}

/** The writer takes it back, or the book's owner removes it. */
export async function removeReaction(form: FormData) {
  const { supabase, locale } = await requireMember(field(form, "locale", 2));
  const { error } = await supabase.from("reactions").delete().eq("book_id", field(form, "book", 36)).eq("from_id", field(form, "from", 36));
  if (error) redirect(`/${locale}/friends?error=1`);
  revalidatePath("/", "layout");
}
