import NavBar from "@/components/NavBar";
import Link from "next/link";
import YearView from "@/components/YearView";
import { diary } from "@/lib/diary";
import { avatars, friendIds, names } from "@/lib/people";
import { reading, readingYear } from "@/lib/reading";
import { requireUser } from "@/lib/session";
import { social } from "@/lib/social";
import { mySharing, together } from "@/lib/together";
import { setSharing } from "../together/actions";

export default async function Year({ params }: { params: Promise<{ locale: string }> }) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const [{ data: books, error }, sharing, friends] = await Promise.all([
    supabase.from("books").select("finished_on").eq("status", "finished"),
    mySharing(supabase, user.id),
    friendIds(supabase, user.id),
  ]);
  const year = readingYear((books ?? []).map((b) => b.finished_on));
  const counts = sharing?.counts ? (await supabase.rpc("reading_counts")).data : null;
  const readers = (counts ?? []) as { user_id: string; this_year: number }[];
  const ids = [user.id, ...friends];
  const [who, photos] = await Promise.all([names(supabase, ids), avatars(supabase, ids)]);
  const ranking = readers
    .map((r) => ({ id: r.user_id, name: who.get(r.user_id) ?? social[locale].reader, photo: photos.get(r.user_id), books: r.this_year, me: r.user_id === user.id, href: r.user_id === user.id ? undefined : `/${locale}/friends/${r.user_id}` }))
    .sort((a, b) => b.books - a.books);
  const w = together[locale];

  return (
    <main>
      <p><Link href={`/${locale}/books`}>← {diary[locale].myBooks}</Link></p>
      {error && <p role="alert">{diary[locale].error}</p>}
      <YearView locale={locale} name={who.get(user.id) ?? reading[locale].you} photo={photos.get(user.id)} {...year} ranking={ranking} />
      {sharing && !sharing.counts && (
        <form action={setSharing}>
          <h2>{reading[locale].rating}</h2>
          <p className="muted">{w.countsHint}</p>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="what" value="counts" />
          <button className="button" name="on" value="yes">{w.joinCounts}</button>
        </form>
      )}
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
