import { redirect, notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

/** Signed-in Supabase client; visitors without a session go back to the home page. */
export async function requireUser(locale: string) {
  if (!isLocale(locale)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect(`/${locale}`);
  return { supabase, user: data.user, locale };
}
