import Back from "@/components/Back";
import Block from "@/components/Block";
import NavBar from "@/components/NavBar";
import { notFound } from "next/navigation";
import FriendView, { type FriendBook } from "@/components/FriendView";
import { isId } from "@/lib/forms";
import { avatars, friendIds, names } from "@/lib/people";
import { reading } from "@/lib/reading";
import { requireMember } from "@/lib/session";
import { social } from "@/lib/social";

export default async function Friend({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const raw = await params;
  const { supabase, user, locale } = await requireMember(raw.locale);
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
      <p><Back href={`/${locale}/friends`} /></p>
      <FriendView locale={locale} name={open?.name ?? who.get(id) ?? social[locale].reader} photo={open?.avatar ?? photos.get(id)} books={open?.books ?? null} count={count} />
      {id !== user.id && <Block locale={locale} other={id} about={`Reader ${id}`} />}
      <NavBar locale={locale} supabase={supabase} user={user} here="friends" />
    </main>
  );
}
