import NotifyButton from "@/components/NotifyButton";
import { extra } from "@/lib/extra";
import { savePush } from "../push";
import Link from "next/link";
import BookTabs from "@/components/BookTabs";
import Cover from "@/components/Cover";
import NavBar from "@/components/NavBar";
import OfferForm from "@/components/OfferForm";
import OfferList, { type Listed } from "@/components/OfferList";
import { diary } from "@/lib/diary";
import { waiting } from "@/lib/offers";
import { avatars, friendIds } from "@/lib/people";
import { about, countries } from "@/lib/profile";
import { sameBook } from "@/lib/same";
import { requireUser } from "@/lib/session";
import { langs, swap, type Condition, type Kind } from "@/lib/swap";
import { answerRequest, askFor, removeOffer, reserveOffer, saveOffer } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ book?: string; tab?: string; error?: string }> };
type Offer = { book_id: string; user_id: string; kind: Kind; price: string | null; title: string; author: string | null; cover: string | null; name: string; lang: string; country: string; city: string | null; everyone: boolean; condition: Condition; note: string | null; reserved: boolean };

export default async function Swap({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const { book: chosen, tab, error: problem } = await searchParams;
  const w = swap[locale];
  const [{ data, error }, { data: books }, friends, contacts, requests, planned, messages, photoRows] = await Promise.all([
    supabase.from("offers").select("*").order("created_at", { ascending: false }).limit(500),
    supabase.from("books").select("id, title").order("title"),
    friendIds(supabase, user.id),
    // The rules return my own contacts and those whose owner accepted my request.
    supabase.from("offer_contacts").select("book_id, contact"),
    supabase.from("offer_requests").select("book_id, from_id, name, accepted"),
    supabase.from("books").select("title, author").eq("status", "planned"),
    supabase.from("offer_messages").select("book_id, from_id, author_id").order("created_at", { ascending: false }).limit(1000),
    supabase.from("offer_photos").select("book_id"),
  ]);
  const pictured = new Set((photoRows.data ?? []).map((p) => p.book_id as string));
  const contact = new Map((contacts.data ?? []).map((c) => [c.book_id as string, c.contact as string]));
  const asks = (requests.data ?? []) as { book_id: string; from_id: string; name: string; accepted: boolean }[];
  const offers = (data ?? []) as Offer[];
  const mine = offers.filter((o) => o.user_id === user.id);
  const theirs = offers.filter((o) => o.user_id !== user.id);
  // Photos are visible for friends only; a stranger shows as a letter.
  const photos = await avatars(supabase, friends);
  const me = about(user.user_metadata);
  const regions = new Intl.DisplayNames([locale], { type: "region" });
  const english = new Intl.DisplayNames(["en"], { type: "region" });
  const tongues = new Intl.DisplayNames([locale], { type: "language" });
  const list = countries.map((code) => ({ code, label: regions.of(code) ?? code, english: english.of(code) ?? code })).sort((x, y) => x.label.localeCompare(y.label, locale));
  const languages = langs.map((code) => ({ code, label: code === "other" ? w.other : tongues.of(code) ?? code }));
  const language = (code: string) => languages.find((l) => l.code === code)?.label ?? code;
  // Own country first, then own city, then a language the reader reads.
  const reads = (user.user_metadata?.bb_langs as string[] | undefined) ?? [locale];
  const near = (o: Offer) => (o.country !== me?.country ? 0 : o.city && o.city === me.city ? 4 : 2) + (reads.includes(o.lang) ? 1 : 0);
  const found: Listed[] = [...theirs].sort((x, y) => near(y) - near(x)).map((o) => ({
    id: o.book_id, title: o.title, author: o.author ?? "", cover: o.cover, kind: w.kinds[o.kind] + (o.price ? ` · ${o.price}` : ""), reserved: o.reserved,
    lang: o.lang, language: language(o.lang), country: o.country, countryName: regions.of(o.country) ?? o.country, city: o.city ?? "",
    name: o.name, photo: photos.get(o.user_id), contact: contact.get(o.book_id) ?? null, asked: asks.some((r) => r.book_id === o.book_id && r.from_id === user.id), mineId: user.id,
    type: o.kind, typeName: w.kinds[o.kind], condition: w.conditions[o.condition], note: o.note ?? "",
    photoUrl: pictured.has(o.book_id) ? `/${locale}/swap/photo/${o.book_id}` : null,
  }));
  const wanted = found.filter((o) => o.country === me?.country && !o.asked && !o.reserved && (planned.data ?? []).some((b) => sameBook(o, b)));
  const news = waiting(asks, messages.data ?? [], user.id) + wanted.length;

  return (
    <main className="library">
      <h1>{w.title}</h1>
      <NotifyButton publicKey={process.env.VAPID_PUBLIC_KEY ?? ""} save={savePush} locale={locale} w={extra[locale]} />
      {(error || problem) && <p role="alert">{diary[locale].error}</p>}
      <BookTabs
        start={tab === "mine" || chosen ? 1 : 0}
        labels={[`${w.find} · ${theirs.length}`, `${w.mine} · ${mine.length}`]}
        panels={[
          <div key="theirs">
            {wanted.length > 0 && <p className="news" role="status">{w.nearby}: {wanted.map((o) => o.title).join(", ")}</p>}
            {theirs.length === 0 ? <p>{w.none}</p> : <OfferList offers={found} w={w} locale={locale} home={me?.country ?? ""} ask={askFor} />}
          </div>,
          <div key="mine">
            {mine.length === 0 && !chosen && <p>{w.noneMine}</p>}
            <ul className="cards">
              {mine.map((o) => (
                <li key={o.book_id} className="offer">
                  <Cover title={o.title} author={o.author} src={o.cover} />
                  <div>
                    <strong>{o.title}</strong>
                    {o.author && <p className="muted">{o.author}</p>}
                    <p><span className="kind">{w.kinds[o.kind]}{o.price ? ` · ${o.price}` : ""}</span>{o.reserved && <span className="kind held">{w.reserved}</span>}</p>
                    <p className="muted"><small>{[language(o.lang), o.city, regions.of(o.country), o.everyone ? w.everyone : w.friends].filter(Boolean).join(", ")}</small></p>
                    {asks.filter((r) => r.book_id === o.book_id).map((r) => (
                      <div key={r.from_id} className="ask">
                        <p><b>{r.name}</b> {r.accepted ? `— ${w.shared}` : w.theyWant}</p>
                        <div className="row">
                          <Link className="button" href={`/${locale}/swap/chat/${o.book_id}/${r.from_id}`}>{w.chat}</Link>
                          <form action={answerRequest} className="row">
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="book" value={o.book_id} />
                            <input type="hidden" name="from" value={r.from_id} />
                            {!r.accepted && contact.has(o.book_id) && <button className="button quiet" name="yes" value="yes">{w.share}</button>}
                            <button className="button quiet" name="yes" value="no">{w.decline}</button>
                          </form>
                        </div>
                      </div>
                    ))}
                    <div className="row ask">
                      <form action={reserveOffer}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="book" value={o.book_id} />
                        <button className="button quiet" name="yes" value={o.reserved ? "no" : "yes"}>{o.reserved ? w.unreserve : w.reserve}</button>
                      </form>
                      <form action={removeOffer}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="book" value={o.book_id} />
                        <button className="button quiet">{w.gone}</button>
                      </form>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <details className="edit" open={Boolean(chosen) || mine.length === 0}>
              <summary>{w.offer}</summary>
              <OfferForm key={chosen ?? ""} action={saveOffer} locale={locale} books={books ?? []} chosen={chosen} contact={mine.map((o) => contact.get(o.book_id)).find(Boolean) ?? ""} place={{ list, country: me?.country ?? "", city: me?.city ?? "" }} languages={languages} other={{ pick: extra[locale].otherBook, title: diary[locale].bookTitle, author: diary[locale].author }} w={w} />
            </details>
          </div>,
        ]}
      />
      <NavBar locale={locale} supabase={supabase} user={user} here="swap" news={news} />
    </main>
  );
}
