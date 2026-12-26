import { redirect, notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { about } from "@/lib/profile";
import { rulesVersion } from "@/lib/terms";
import { createClient } from "@/lib/supabase/server";

/**
 * Signed-in Supabase client; visitors without a session go back to the home page,
 * and people who have not filled in their profile (age 16+) or accepted the current rules go there first.
 * `anyProfile` is for the pages everyone must reach: the profile itself and "my data".
 */
export async function requireUser(locale: string, anyProfile = false) {
  if (!isLocale(locale)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect(`/${locale}`);
  if (!anyProfile && about(data.user.user_metadata)?.rules !== rulesVersion) redirect(`/${locale}/profile`);
  return { supabase, user: data.user, locale };
}

/** Pages where readers meet each other: a guest is offered to sign in first. */
export async function requireMember(locale: string) {
  const ctx = await requireUser(locale);
  if (ctx.user.app_metadata?.provider === "guest") redirect(`/${ctx.locale}/profile?members=1`);
  return ctx;
}
