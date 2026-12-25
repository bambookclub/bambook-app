"use server";

import { langs } from "@/lib/swap";
import { redirect } from "next/navigation";
import { searchCities } from "@/lib/cities";
import { field } from "@/lib/forms";
import { about, ages, countries, safeNext } from "@/lib/profile";
import { rulesVersion } from "@/lib/terms";
import { requireUser } from "@/lib/session";

export async function saveProfile(form: FormData) {
  const { supabase, user, locale } = await requireUser(field(form, "locale", 2), true);
  const next = safeNext(field(form, "next", 100), locale);
  const name = field(form, "name", 60);
  const country = field(form, "country", 2);
  const age = field(form, "age", 5);
  if (!name || !countries.includes(country) || !(ages as readonly string[]).includes(age) || form.get("adult") !== "yes" || form.get("rules") !== "yes") {
    redirect(`/${locale}/profile?error=1`);
  }
  const old = about(user.user_metadata);
  const saved = await supabase.from("profiles").upsert({ id: user.id, display_name: name, locale }, { onConflict: "id" });
  const meta = await supabase.auth.updateUser({ data: { bb_profile: { country, city: field(form, "city", 60), age, rules: rulesVersion, rulesAt: old?.rules === rulesVersion && old.rulesAt ? old.rulesAt : new Date().toISOString() } } });
  if (saved.error || meta.error) redirect(`/${locale}/profile?error=1`);
  redirect(next);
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

export async function findCities(locale: string, country: string, q: string) {
  await requireUser(locale, true);
  const typed = String(q).trim().slice(0, 60);
  return countries.includes(country) && typed.length >= 2 ? searchCities(country, typed, locale) : [];
}

export async function saveLanguages(form: FormData) {
  const { supabase, locale } = await requireUser(field(form, "locale", 2));
  const picked = form.getAll("lang").map(String).filter((l) => (langs as readonly string[]).includes(l));
  const { error } = await supabase.auth.updateUser({ data: { bb_langs: picked.length ? picked : [locale] } });
  if (error) redirect(`/${locale}/profile?error=1`);
  redirect(`/${locale}/profile`);
}
