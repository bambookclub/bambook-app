import type { SupabaseClient } from "@supabase/supabase-js";
import { fixed } from "@/lib/fixed";
import type { Locale } from "@/lib/i18n";

/** Messages from the app waiting for this reader. A new kind of message is one more entry here. */
export async function inbox(supabase: SupabaseClient, locale: Locale): Promise<{ id: string; text: string }[]> {
  const { data } = await supabase.from("page_errors").select("fixed_at");
  return data?.some((f: { fixed_at: string | null }) => f.fixed_at) ? [{ id: "fixed", text: fixed[locale][0] }] : [];
}
