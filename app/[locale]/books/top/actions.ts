"use server";

import { isId } from "@/lib/forms";
import { isLocale } from "@/lib/i18n";
import { requireUser } from "@/lib/session";

/** Kept with the account, so the order is the same on every phone and goes away with the account. */
export async function saveOrder(locale: string, ids: string[], chosen = false) {
  if (!isLocale(locale) || !Array.isArray(ids) || ids.length > 10 || !ids.every((id) => typeof id === "string" && isId(id))) return false;
  const { supabase } = await requireUser(locale);
  const { error } = await supabase.auth.updateUser({ data: { bb_top: ids, ...(chosen === true && { bb_top_fixed: true }) } });
  return !error;
}
