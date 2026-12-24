import Link from "next/link";
import BookTabs from "@/components/BookTabs";
import Cover from "@/components/Cover";
import NavBar from "@/components/NavBar";
import OfferForm from "@/components/OfferForm";
import Reader from "@/components/Reader";
import { isOwner } from "@/lib/admin";
import { diary } from "@/lib/diary";
import { avatars, friendIds, names } from "@/lib/people";
import { requireUser } from "@/lib/session";
import { social } from "@/lib/social";
import { swap, type Kind } from "@/lib/swap";
import { removeOffer, saveOffer } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ book?: string; tab?: string; error?: string }> };
type Offer = { book_id: string; user_id: string; kind: Kind; price: string | null; contact: string | null; title: string; author: string | null; cover: string | null };

export default async function Swap({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const { book: chosen, tab, error: problem } = await searchParams;
  const w = swap[locale];
  const [{ data, error }, { data: books }, friends] = await Promise.all([
    supabase.from("offers").select("*").order("created_at", { ascending: false }),
    supabase.from("books").select("id, title").order("title"),
    friendIds(supabase, user.id),
  ]);
  const offers = (data ?? []) as Offer[];
  const theirs = offers.filter((o) => o.user_id !== user.id);
  const mine = offers.filter((o) => o.user_id === user.id);
  const owners = [...new Set(theirs.map((o) => o.user_id))];
  const [who, photos] = await Promise.all([names(supabase, owners), avatars(supabase, owners)]);

  const row = (o: Offer, extra: React.ReactNode) => (
    <li key={o.book_id} className="offer">
      <Cover title={o.title} author={o.author} src={o.cover} />
      <div>
        <strong>{o.title}</strong>
        {o.author && <p className="muted">{o.author}</p>}
        <p><span className="kind">{w.kinds[o.kind]}{o.price ? ` · ${o.price}` : ""}</span></p>
        {extra}
      </div>
    </li>
  );

  return (
    <main className="library">
      <h1>{w.title}</h1>
      {(error || problem) && <p role="alert">{diary[locale].error}</p>}
      <BookTabs
        start={tab === "mine" || chosen ? 1 : 0}
        labels={[`${w.theirs} · ${theirs.length}`, `${w.mine} · ${mine.length}`]}
        panels={[
          <div key="theirs">
            {theirs.length === 0 && <p>{w.none}</p>}
            {theirs.length === 0 && friends.length === 0 && <p><Link className="button wide" href={`/${locale}/friends`}>{w.invite}</Link></p>}
            <ul className="cards">
              {theirs.map((o) => row(o, (
                <div className="owner">
                  <Reader name={who.get(o.user_id) ?? social[locale].reader} photo={photos.get(o.user_id)} level={-1} />
                  <p>{who.get(o.user_id) ?? social[locale].reader}{o.contact && <b>{o.contact}</b>}</p>
                </div>
              )))}
            </ul>
          </div>,
          <div key="mine">
            {mine.length === 0 && !chosen && <p>{w.noneMine}</p>}
            <ul className="cards">
              {mine.map((o) => row(o, (
                <form action={removeOffer}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="book" value={o.book_id} />
                  <button className="button quiet">{w.remove}</button>
                </form>
              )))}
            </ul>
            <details className="edit" open={Boolean(chosen) || mine.length === 0}>
              <summary>{w.offer}</summary>
              <OfferForm key={chosen ?? ""} action={saveOffer} locale={locale} books={books ?? []} chosen={chosen} contact={mine.find((o) => o.contact)?.contact ?? ""} w={w} />
            </details>
          </div>,
        ]}
      />
      <NavBar locale={locale} userId={user.id} owner={isOwner(user)} here="swap" />
    </main>
  );
}
