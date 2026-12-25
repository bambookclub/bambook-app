import type { SupabaseClient } from "@supabase/supabase-js";
import { sameBook } from "@/lib/same";

type Offer = { book_id: string; user_id: string; title: string; author: string | null; country: string; city: string | null };

/**
 * What is waiting in "Swap": offers of books from the reader's "want to read" list in their country,
 * requests for the reader's own books, and contacts the reader has been given.
 */
export async function swapNews(supabase: SupabaseClient, userId: string, country?: string) {
  const [offers, requests, wanted] = await Promise.all([
    supabase.from("offers").select("book_id, user_id, title, author, country, city").neq("user_id", userId).limit(500),
    supabase.from("offer_requests").select("book_id, from_id, accepted"),
    supabase.from("books").select("title, author").eq("status", "planned"),
  ]);
  const near = ((offers.data ?? []) as Offer[]).filter((o) => o.user_id !== userId && (!country || o.country === country));
  const matches = near.filter((o) => (wanted.data ?? []).some((b) => sameBook(o, b)));
  const asked = (requests.data ?? []) as { book_id: string; from_id: string; accepted: boolean }[];
  const waiting = asked.filter((r) => r.from_id !== userId && !r.accepted).length;
  const given = asked.filter((r) => r.from_id === userId && r.accepted).length;
  return { matches, count: matches.length + waiting + given };
}
