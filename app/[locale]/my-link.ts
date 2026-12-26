"use server";

import { isLocale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

/** The signed-in reader's invitation address, so whoever opens a shared link is offered as a friend. */
export async function myLink(locale: string) {
  if (!isLocale(locale)) return null;
  const user = (await (await createClient()).auth.getUser()).data.user;
  // Without the language, so the link opens in the receiver's own.
  return user && user.app_metadata?.provider !== "guest" ? `/friend/${user.id}` : null;
}
