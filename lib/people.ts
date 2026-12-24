import type { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

/** Display names of the given users; RLS returns only people connected to the viewer. */
export async function names(supabase: Client, ids: string[]) {
  const { data } = ids.length ? await supabase.from("profiles").select("id, display_name").in("id", ids) : { data: [] };
  return new Map((data ?? []).map((p) => [p.id as string, p.display_name as string]));
}

/** Ids of accepted friends. */
export async function friendIds(supabase: Client, me: string) {
  const { data } = await supabase.from("friendships").select("requester_id, addressee_id").eq("accepted", true);
  return (data ?? []).map((f) => (f.requester_id === me ? f.addressee_id : f.requester_id) as string);
}

/** Profile photos of the given users. Empty until the database has the column. */
export async function avatars(supabase: Client, ids: string[]) {
  const { data } = ids.length ? await supabase.from("profiles").select("id, avatar").in("id", ids) : { data: [] };
  return new Map((data ?? []).filter((p) => p.avatar).map((p) => [p.id as string, p.avatar as string]));
}
