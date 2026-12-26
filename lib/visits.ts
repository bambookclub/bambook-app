import type { SupabaseClient } from "@supabase/supabase-js";

export type Possible = { other: string; name: string; avatar: string | null; opened_mine: boolean };

/** Empty until the database has the table behind it. */
export async function possibleFriends(supabase: SupabaseClient) {
  const { data } = await supabase.rpc("possible_friends");
  return ((data ?? []) as (Omit<Possible, "opened_mine"> & { opened_mine: number })[]).map((p) => ({ ...p, opened_mine: Boolean(p.opened_mine) }));
}
