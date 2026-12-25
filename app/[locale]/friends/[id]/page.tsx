import NavBar from "@/components/NavBar";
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
  if (!isId(id)) notFound();
  // Null unless the owner's choice (everyone / friends / only me) lets this reader see the books.
  const [shelf, friends] = await Promise.all([supabase.rpc("shelf_of", { reader: id }), friendIds(supabase, user.id)]);
  const open = (shelf.data ?? null) as { name: string; avatar: string | null; books: FriendBook[] } | null;
  if (!open && !friends.includes(id)) notFound();
  const [who, photos, counts] = await Promise.all([names(supabase, [id]), avatars(supabase, [id]), supabase.rpc("reading_counts")]);
  const count = ((counts.data ?? []) as { user_id: string; this_year: number }[]).find((r) => r.user_id === id)?.this_year;
  return (
    <main>
      <p><Link href={`/${locale}/friends`}>← {reading[locale].back}</Link></p>
      <FriendView locale={locale} name={open?.name ?? who.get(id) ?? social[locale].reader} photo={open?.avatar ?? photos.get(id)} books={open?.books ?? null} count={count} />
      <NavBar locale={locale} supabase={supabase} user={user} here="friends" />
    </main>
  );
}
