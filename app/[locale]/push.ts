"use server";

import { requireUser } from "@/lib/session";

export async function savePush(locale: string, sub: { endpoint?: string; keys?: Record<string, string> }) {
  const { supabase } = await requireUser(locale);
  const { error } = await supabase.rpc("save_push", { p_endpoint: String(sub.endpoint), p_p256dh: String(sub.keys?.p256dh), p_auth: String(sub.keys?.auth), p_locale: locale });
  return !error;
}
