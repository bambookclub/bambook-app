import type { SupabaseClient } from "@supabase/supabase-js";
import { sameBook } from "@/lib/same";

type Offer = { book_id: string; user_id: string; title: string; author: string | null; country: string; city: string | null; reserved: boolean };

/**
 * What is waiting in "Swap": offers of books from the reader's "want to read" list in their country,
 * requests for the reader's own books, and contacts the reader has been given.
 */
export async function swapNews(supabase: SupabaseClient, userId: string, country?: string) {
  const [offers, requests, wanted, messages] = await Promise.all([
    supabase.from("offers").select("book_id, user_id, title, author, country, city, reserved").neq("user_id", userId).limit(500),
    supabase.from("offer_requests").select("book_id, from_id, accepted"),
    supabase.from("books").select("title, author").eq("status", "planned"),
    supabase.from("offer_messages").select("book_id, from_id, author_id").order("created_at", { ascending: false }).limit(1000),
  ]);
  const near = ((offers.data ?? []) as Offer[]).filter((o) => o.user_id !== userId && (!country || o.country === country));
  const asked = (requests.data ?? []) as Ask[];
  const matches = near.filter((o) => !o.reserved && !asked.some((r) => r.book_id === o.book_id && r.from_id === userId) && (wanted.data ?? []).some((b) => sameBook(o, b)));
  return { matches, count: matches.length + waiting(asked, messages.data ?? [], userId) };
}

type Ask = { book_id: string; from_id: string };

/** Talks waiting for this reader: the last word is the other person's, or a new request has no word yet. */
export function waiting(asks: Ask[], messages: { book_id: string; from_id: string; author_id: string }[], userId: string) {
  return asks.filter((r) => {
    const last = messages.find((m) => m.book_id === r.book_id && m.from_id === r.from_id); // newest first
    return last ? last.author_id !== userId : r.from_id !== userId;
  }).length;
}
