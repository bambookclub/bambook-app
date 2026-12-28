"use server";

import { notify } from "@/lib/push";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { field, isId } from "@/lib/forms";
import { allowed } from "@/lib/limit";
import { requireUser } from "@/lib/session";

// Row Level Security: only the person invited can accept, and only friends can send recommendations.
async function context(form: FormData) {
  const ctx = await requireUser(field(form, "locale", 2));
  const other = field(form, "other", 36);
  return { ...ctx, other: isId(other) ? other : "", back: `/${ctx.locale}/friends` };
}

/** Sent by the person who opened an invitation link: a request that the link's owner then accepts. */
export async function requestFriend(form: FormData) {
  const { supabase, user, other, back } = await context(form);
  if (!(await allowed("WRITES", user.id))) redirect(`${back}?error=1`);
  if (!other || other === user.id) redirect(back);
  const { data: existing } = await supabase
    .from("friendships")
    .select("requester_id")
    .or(`and(requester_id.eq.${other},addressee_id.eq.${user.id}),and(requester_id.eq.${user.id},addressee_id.eq.${other})`);
  if (!existing?.length) {
    const { error } = await supabase.from("friendships").insert({ addressee_id: other, ...(form.has("kind") && { kind: form.get("kind") === "acquaintance" ? "acquaintance" : "friend" }) });
    if (error) redirect(`${back}?error=1`);
  }
  redirect(back);
}

export async function hideVisit(form: FormData) {
  const { supabase, other, back } = await context(form);
  if (other) await supabase.rpc("hide_visit", { p_other: other });
  revalidatePath(back);
}

export async function acceptFriend(form: FormData) {
  const { supabase, user, other, back } = await context(form);
  const { error } = await supabase.from("friendships").update({ accepted: true }).eq("requester_id", other).eq("addressee_id", user.id);
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
}

export async function removeFriend(form: FormData) {
  const { supabase, user, other, back } = await context(form);
  if (!other) redirect(back);
  const { error } = await supabase
    .from("friendships")
    .delete()
    .or(`and(requester_id.eq.${other},addressee_id.eq.${user.id}),and(requester_id.eq.${user.id},addressee_id.eq.${other})`);
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
}

export async function recommend(form: FormData) {
  const { user, supabase, locale, other } = await context(form);
  if (!(await allowed("WRITES", user.id))) redirect(`/${locale}/books?error=1`);
  const id = field(form, "book", 36);
  const back = `/${locale}/books/${id}`;
  const { data: book } = await supabase.from("books").select("title, author").eq("id", id).maybeSingle();
  if (!book || !other) redirect(back);
  const { error } = await supabase
    .from("recommendations")
    .insert({ to_id: other, title: book.title, author: book.author, message: field(form, "message", 1000) || null });
  if (!error) await notify(supabase, "push_targets_recommend", { p_to: other }, "recommend", "/friends", book.title);
  redirect(`${back}?${error ? "error=1" : "sent=1"}`);
}

export async function takeRecommendation(form: FormData) {
  const { supabase, user, locale, back } = await context(form);
  const id = field(form, "id", 36);
  const { data: rec } = await supabase.from("recommendations").select("title, author").eq("id", id).eq("to_id", user.id).maybeSingle();
  if (!rec) redirect(back);
  if (form.get("add") === "yes") {
    const { error } = await supabase.from("books").insert({ title: rec.title, author: rec.author });
    if (error) redirect(`${back}?error=1`);
  }
  await supabase.from("recommendations").delete().eq("id", id);
  if (form.get("add") === "yes") redirect(`/${locale}/books`);
  revalidatePath(back);
}
