import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { googleReady } from "@/lib/d1/auth";
import { d1, d1Client } from "@/lib/d1/client";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// The row types are not generated, so both clients answer with untyped rows.
// eslint-disable-next-line
type Client = SupabaseClient<any, "public", any>;

export async function createClient(): Promise<Client> {
  const store = await cookies();
  const db = d1();
  // The D1 client answers the calls the app makes, not the whole of Supabase.
  if (db) return (await d1Client(db, store)) as unknown as Client;
  return createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot set cookies; proxy.ts refreshes the session.
        }
      },
    },
  });
}

/** True once the Google provider is switched on in Supabase, so we never show a dead button. */
export async function googleEnabled() {
  if (d1()) return googleReady();
  if (!supabaseUrl || !supabaseKey) return false;
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: supabaseKey },
      next: { revalidate: 60 },
    });
    return res.ok && Boolean((await res.json()).external?.google);
  } catch {
    return false;
  }
}
