import BookTabs from "@/components/BookTabs";
import Cover from "@/components/Cover";
import NavBar from "@/components/NavBar";
import OfferForm from "@/components/OfferForm";
import OfferList, { type Listed } from "@/components/OfferList";
import { isOwner } from "@/lib/admin";
import { diary } from "@/lib/diary";
import { avatars, friendIds } from "@/lib/people";
import { about, countries } from "@/lib/profile";
import { requireUser } from "@/lib/session";
import { langs, swap, type Kind } from "@/lib/swap";
import { removeOffer, saveOffer } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ book?: string; tab?: string; error?: string }> };
type Offer = { book_id: string; user_id: string; kind: Kind; price: string | null; contact: string | null; title: string; author: string | null; cover: string | null; name: string; lang: string; country: string; city: string | null; everyone: boolean };

export default async function Swap({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const { book: chosen, tab, error: problem } = await searchParams;
  const w = swap[locale];
  const [{ data, error }, { data: books }, friends] = await Promise.all([
    supabase.from("offers").select("*").order("created_at", { ascending: false }).limit(500),
    supabase.from("books").select("id, title").order("title"),
    friendIds(supabase, user.id),
  ]);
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
  // The reader's own city first, then their country: those are the books they can pick up.
  const near = (o: Offer) => (o.country !== me?.country ? 0 : o.city && o.city === me.city ? 2 : 1);
  const found: Listed[] = [...theirs].sort((x, y) => near(y) - near(x)).map((o) => ({
    id: o.book_id, title: o.title, author: o.author ?? "", cover: o.cover, kind: w.kinds[o.kind] + (o.price ? ` · ${o.price}` : ""),
    lang: o.lang, language: language(o.lang), country: o.country, countryName: regions.of(o.country) ?? o.country, city: o.city ?? "",
    name: o.name, photo: photos.get(o.user_id), contact: o.contact,
  }));

  return (
    <main className="library">
      <h1>{w.title}</h1>
      {(error || problem) && <p role="alert">{diary[locale].error}</p>}
      <BookTabs
        start={tab === "mine" || chosen ? 1 : 0}
        labels={[`${w.find} · ${theirs.length}`, `${w.mine} · ${mine.length}`]}
        panels={[
          <div key="theirs">
            {theirs.length === 0 ? <p>{w.none}</p> : <OfferList offers={found} w={w} />}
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
                    <p><span className="kind">{w.kinds[o.kind]}{o.price ? ` · ${o.price}` : ""}</span></p>
                    <p className="muted"><small>{[language(o.lang), o.city, regions.of(o.country), o.everyone ? w.everyone : w.friends].filter(Boolean).join(", ")}</small></p>
                    <form action={removeOffer}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="book" value={o.book_id} />
                      <button className="button quiet">{w.remove}</button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
            <details className="edit" open={Boolean(chosen) || mine.length === 0}>
              <summary>{w.offer}</summary>
              <OfferForm key={chosen ?? ""} action={saveOffer} locale={locale} books={books ?? []} chosen={chosen} contact={mine.find((o) => o.contact)?.contact ?? ""} place={{ list, country: me?.country ?? "", city: me?.city ?? "" }} languages={languages} w={w} />
            </details>
          </div>,
        ]}
      />
      <NavBar locale={locale} userId={user.id} owner={isOwner(user)} here="swap" />
    </main>
  );
}
