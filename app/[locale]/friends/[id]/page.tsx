import Link from "next/link";
import { notFound } from "next/navigation";
import FriendView, { type FriendBook } from "@/components/FriendView";
import { isId } from "@/lib/forms";
import { avatars, friendIds, names } from "@/lib/people";
import { reading } from "@/lib/reading";
import { requireUser } from "@/lib/session";
import { social } from "@/lib/social";

export default async function Friend({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const raw = await params;
  const { supabase, user, locale } = await requireUser(raw.locale);
  const id = raw.id;
  if (!isId(id) || !(await friendIds(supabase, user.id)).includes(id)) notFound();
  const [who, photos, books, counts] = await Promise.all([
    names(supabase, [id]),
    avatars(supabase, [id]),
    supabase.rpc("friend_books", { friend: id }),
    supabase.rpc("reading_counts"),
  ]);
  // The function returns null when titles are switched off, an empty list when there are no books.
  const count = ((counts.data ?? []) as { user_id: string; this_year: number }[]).find((r) => r.user_id === id)?.this_year;
  return (
    <main>
      <p><Link href={`/${locale}/friends`}>← {reading[locale].back}</Link></p>
      <FriendView locale={locale} name={who.get(id) ?? social[locale].reader} photo={photos.get(id)} books={(books.data ?? null) as FriendBook[] | null} count={count} />
    </main>
  );
}
