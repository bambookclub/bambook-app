import type { SupabaseClient } from "@supabase/supabase-js";
import { after } from "next/server";
import webpush from "web-push";
import { extra } from "@/lib/extra";
import type { Locale } from "@/lib/i18n";

type Target = { endpoint: string; p256dh: string; auth: string; locale: Locale };

/** Sends after the page has answered. Without the keys, or before the database is ready, nothing happens. */
export async function notify(supabase: SupabaseClient, call: "push_targets_chat" | "push_targets_wanted" | "push_targets_link" | "push_targets_reaction" | "push_targets_recommend", args: Record<string, string>, what: "message" | "request" | "wanted" | "maybe" | "reaction" | "recommend", path: string, detail = "") {
  const publicKey = process.env.VAPID_PUBLIC_KEY, privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return;
  const { data } = await supabase.rpc(call, args);
  const targets = (data ?? []) as Target[];
  if (!targets.length) return;
  after(async () => {
    const vapidDetails = { subject: "mailto:bambookclub.app@gmail.com", publicKey, privateKey };
    await Promise.allSettled(targets.map((t) => webpush.sendNotification(
      { endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } },
      JSON.stringify({ body: extra[t.locale][what].replace("{book}", detail), url: `/${t.locale}${path}` }),
      { vapidDetails, TTL: 86400 },
    )));
  });
}
