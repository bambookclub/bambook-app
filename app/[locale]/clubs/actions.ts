"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { field, isId } from "@/lib/forms";
import { allowed } from "@/lib/limit";
import { requireUser } from "@/lib/session";

// Who may do what is enforced by Row Level Security.
async function context(form: FormData) {
  const ctx = await requireUser(field(form, "locale", 2));
  const club = field(form, "club", 36);
  return { ...ctx, club, back: `/${ctx.locale}/clubs/${club}` };
}

export async function createClub(form: FormData) {
  const { user, supabase, locale } = await context(form);
  if (!(await allowed("WRITES", user.id))) redirect(`/${locale}/clubs?error=1`);
  const name = field(form, "name", 80);
  if (!name) redirect(`/${locale}/clubs`);
  const { data, error } = await supabase.from("clubs").insert({ name }).select("id").single();
  if (error) redirect(`/${locale}/clubs?error=1`);
  redirect(`/${locale}/clubs/${data.id}`);
}

export async function joinClub(form: FormData) {
  const { supabase, locale } = await context(form);
  const code = field(form, "code", 36);
  const { data, error } = isId(code) ? await supabase.rpc("join_club", { code }) : { data: null, error: true };
  if (error) redirect(`/${locale}/clubs?error=1`);
  redirect(`/${locale}/clubs/${data}`);
}

export async function addPost(form: FormData) {
  const { user, supabase, club, back } = await context(form);
  if (!(await allowed("WRITES", user.id))) redirect(`${back}?error=1`);
  const body = field(form, "body", 5000);
  if (!body) redirect(back);
  const spoiler = form.get("spoiler") === "yes";
  // How far the writer had read: whoever gets there sees it without a tap.
  const { data: mine } = await supabase.from("club_members").select("progress").eq("club_id", club).eq("user_id", user.id).maybeSingle();
  const { error } = await supabase.from("club_posts").insert({ club_id: club, body, is_spoiler: spoiler, ...(spoiler && mine?.progress > 0 && { at: mine!.progress }) });
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
}

export async function deletePost(form: FormData) {
  const { supabase, back } = await context(form);
  const { error } = await supabase.from("club_posts").delete().eq("id", field(form, "post", 36));
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
}

export async function renameClub(form: FormData) {
  const { supabase, club, back } = await context(form);
  const name = field(form, "name", 80);
  if (name) {
    const { error } = await supabase.from("clubs").update({ name }).eq("id", club);
    if (error) redirect(`${back}?error=1`);
  }
  revalidatePath(back);
}

export async function editPost(form: FormData) {
  const { user, supabase, back } = await context(form);
  if (!(await allowed("WRITES", user.id))) redirect(`${back}?error=1`);
  const body = field(form, "body", 5000);
  if (body) {
    const { error } = await supabase.from("club_posts").update({ body }).eq("id", field(form, "post", 36)).eq("user_id", user.id);
    if (error) redirect(`${back}?error=1`);
  }
  revalidatePath(back);
}

export async function setNow(form: FormData) {
  const { supabase, club, back } = await context(form);
  const meet = field(form, "meet", 16);
  const { error } = await supabase.from("clubs").update({
    book: field(form, "book", 300) || null,
    meet_at: /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(meet) ? meet : null,
  }).eq("id", club);
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
}

export async function setProgress(form: FormData) {
  const { supabase, user, club, back } = await context(form);
  const { error } = await supabase.from("club_members").update({ progress: Number(field(form, "progress", 3)) || 0 })
    .eq("club_id", club).eq("user_id", user.id);
  if (error) redirect(`${back}?error=1`);
  revalidatePath(back);
}

export async function leaveClub(form: FormData) {
  const { supabase, user, locale, club, back } = await context(form);
  const { error } = await supabase.from("club_members").delete().eq("club_id", club).eq("user_id", user.id);
  if (error) redirect(`${back}?error=1`);
  redirect(`/${locale}/clubs`);
}

export async function deleteClub(form: FormData) {
  const { supabase, locale, club, back } = await context(form);
  if (form.get("confirm") !== "yes") redirect(back);
  const { error } = await supabase.from("clubs").delete().eq("id", club);
  if (error) redirect(`${back}?error=1`);
  redirect(`/${locale}/clubs`);
}
