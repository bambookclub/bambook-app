"use server";

import { langs } from "@/lib/swap";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { kinds } from "@/lib/notices";
import { searchCities } from "@/lib/cities";
import { field } from "@/lib/forms";
import { about, ages, countries, safeNext } from "@/lib/profile";
import { rulesVersion } from "@/lib/terms";
import { requireUser } from "@/lib/session";

export async function saveProfile(form: FormData) {
  const { supabase, user, locale } = await requireUser(field(form, "locale", 2), true);
  const asked = field(form, "next", 100);
  const name = field(form, "name", 60);
  const country = field(form, "country", 2);
  const age = field(form, "age", 5);
  if (!name || !countries.includes(country) || (age !== "" && !(ages as readonly string[]).includes(age)) || form.get("adult") !== "yes" || form.get("rules") !== "yes") {
    redirect(`/${locale}/profile?error=1`);
  }
  const old = about(user.user_metadata);
  const picked = form.getAll("lang").map(String).filter((l) => (langs as readonly string[]).includes(l));
  // Only when the list was on the page: at first registration it is not.
  const reads = form.get("langsShown") === "yes" ? { bb_langs: picked.length ? picked : [locale] } : {};
  const saved = await supabase.from("profiles").upsert({ id: user.id, display_name: name, locale }, { onConflict: "id" });
  const meta = await supabase.auth.updateUser({ data: { ...reads, bb_profile: { country, city: field(form, "city", 60), age, rules: rulesVersion, rulesAt: old?.rules === rulesVersion && old.rulesAt ? old.rulesAt : new Date().toISOString() } } });
  // The registration form also asks whether readers with a similar taste may see this person.
  const answer = form.get("similar");
  const shared = !old && user.app_metadata?.provider !== "guest" && (answer === "yes" || answer === "no")
    ? await supabase.from("sharing").upsert({ similar: answer === "yes" }, { onConflict: "user_id" })
    : null;
  if (saved.error || meta.error || shared?.error) redirect(`/${locale}/profile?error=1`);
  // An edit stays on the profile; the first registration goes on to where the person was heading.
  redirect(!asked && old?.rules === rulesVersion ? `/${locale}/profile` : safeNext(asked, locale));
}

export async function savePhoto(form: FormData) {
  const { supabase, user, locale } = await requireUser(field(form, "locale", 2));
  const value = String(form.get("avatar") ?? "");
  const remove = form.get("remove") === "yes";
  const valid = value.length <= 60000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value);
  if (!remove && !valid) redirect(`/${locale}/profile?error=1`);
  const { error } = await supabase.from("profiles").update({ avatar: remove ? null : value }).eq("id", user.id);
  if (error) redirect(`/${locale}/profile?error=1`);
  redirect(`/${locale}/profile`);
}

/** Unticked kinds are remembered, so a kind added later is on for everyone. */
export async function saveNotices(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const wanted = form.getAll("kind").map(String);
  const { error } = await supabase.auth.updateUser({ data: { bb_quiet: kinds.filter((k) => !wanted.includes(k)) } });
  if (error) redirect(`/${locale}/profile?error=1`);
  revalidatePath(`/${locale}/notices`);
  redirect(`/${locale}/notices?saved=1`);
}

export async function findCities(locale: string, country: string, q: string) {
  await requireUser(locale, true);
  const typed = String(q).trim().slice(0, 60);
  return countries.includes(country) && typed.length >= 2 ? searchCities(country, typed, locale) : [];
}
