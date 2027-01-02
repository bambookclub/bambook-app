import { parseDc } from "./dc";
import { toIsbn } from "./isbn";
import { oneBarcode, plain, sameBook, unique } from "./same";

// Book discovery through public catalogues. Queries go from our server, so visitors' IPs are not sent with them.
export type Found = { title: string; author: string; isbn: string; url: string; source: "BamBookClub" | "Open Library" | "Google Books" | "Biblioteka Narodowa" | "Deutsche Nationalbibliothek" | "Bibliothèque nationale de France"; cover: string;
  /** Two letters, when the catalogue says it: translations of one book are listed separately. */
  lang?: string;
  /** The book's original title, for matching the typed words. */
  also?: string;
  /** The picture is the whole work's, not this edition's: it may be in another language. */
  borrowed?: boolean };

const codes: Record<string, string> = { ukr: "uk", rus: "ru", pol: "pl", eng: "en", ger: "de", fre: "fr", bel: "be", cze: "cs", spa: "es", ita: "it",
  ukraiński: "uk", rosyjski: "ru", polski: "pl", angielski: "en", niemiecki: "de", francuski: "fr", białoruski: "be", czeski: "cs", hiszpański: "es", włoski: "it" };

// A catalogue's answer is kept at Cloudflare for a day: the same words are answered at once, and Google's
// daily allowance is not spent twice. Our key is not part of what the answer is filed under.
const request = async (url: string) => {
  const store = (globalThis.caches as (CacheStorage & { default?: Cache }) | undefined)?.default;
  const address = url.replace(/([?&])key=[^&]*/, "$1");
  const kept = await store?.match(address).catch(() => undefined);
  if (kept) return kept;
  const ask = () => fetch(url, {
    headers: { "User-Agent": "BamBookClub (bambookclub.app@gmail.com)" },
    signal: AbortSignal.timeout(4500),
  });
  let res = await ask();
  // "Busy, try again" is usually over at once: one more try. A refusal or a silence is not repeated.
  if (res.status === 502 || res.status === 503 || res.status === 504) res = await ask();
  if (!res.ok) throw new Error(`${new URL(url).hostname} ${res.status}`);
  if (!store) return res;
  const body = await res.text();
  // A broken answer must not be kept for a day (the two national libraries answer in XML, the rest in JSON).
  if (!/\/sru/i.test(url)) JSON.parse(body);
  await store.put(address, new Response(body, { headers: { "Cache-Control": "max-age=86400", "Content-Type": res.headers.get("Content-Type") ?? "text/plain" } })).catch(() => {});
  return new Response(body, { headers: res.headers });
};
const get = async (url: string) => (await request(url)).json();

/** Only catalogue pages may be stored as a book's legal link. */
export function legalUrl(value: string): string | null {
  try {
    const url = new URL(value);
    url.protocol = "https:";
    const { hostname, pathname } = url;
    const ok =
      (hostname === "openlibrary.org" && pathname.startsWith("/works/")) ||
      /^books\.google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(hostname) ||
      hostname === "play.google.com" && pathname.startsWith("/store/books") ||
      hostname === "www.google.com" && pathname.startsWith("/books");
    return ok ? url.toString() : null;
  } catch {
    return null;
  }
}

async function openLibrary(q: string, locale?: string): Promise<Found[]> {
  // A work carries its original (often English) title; the matching edition carries the one the reader typed.
  const data = await get(`https://openlibrary.org/search.json?limit=20&fields=key,title,author_name,cover_i,editions,editions.title,editions.language,editions.cover_i${locale ? `&lang=${locale}` : ""}&q=${encodeURIComponent(q)}`);
  type Edition = { title?: string; language?: string[]; cover_i?: number };
  return (data.docs ?? []).map((d: { key: string; title: string; author_name?: string[]; cover_i?: number; editions?: { docs?: Edition[] } }) => {
    const e = d.editions?.docs?.[0];
    const title = e?.title ?? d.title;
    // The work's picture is usually the original's: it only stands in when the title is the original one.
    const picture = e?.cover_i ?? (title === d.title ? d.cover_i : undefined);
    return {
      title,
      author: d.author_name?.slice(0, 3).join(", ") ?? "",
      isbn: "",
      url: `https://openlibrary.org${d.key}`,
      source: "Open Library" as const,
      cover: picture ? `https://covers.openlibrary.org/b/id/${picture}-S.jpg` : "",
      lang: codes[e?.language?.[0] ?? ""],
      also: d.title,
      borrowed: !e?.cover_i,
    };
  });
}

async function googleBooks(q: string, only?: string): Promise<Found[]> {
  // Without a key Google allows no requests at all. The key is free and needs no payment card.
  const key = process.env.GOOGLE_BOOKS_API_KEY;
  const data = await get(`https://www.googleapis.com/books/v1/volumes?maxResults=20&q=${encodeURIComponent(q)}${only ? `&langRestrict=${only}` : ""}${key ? `&key=${key}` : ""}`);
  type Volume = { volumeInfo: { title: string; subtitle?: string; authors?: string[]; language?: string; infoLink?: string; industryIdentifiers?: { type: string; identifier: string }[]; imageLinks?: { smallThumbnail?: string } } };
  // Some records come with no name at all: there is nothing to show of those.
  return (data.items ?? []).map(({ volumeInfo: v = {} as Volume["volumeInfo"] }: Volume) => ({
    title: fullTitle(q, v.title, v.subtitle),
    also: v.subtitle,
    author: v.authors?.slice(0, 3).join(", ") ?? "",
    isbn: v.industryIdentifiers?.find((i) => i.type === "ISBN_13")?.identifier ?? "",
    url: legalUrl(v.infoLink ?? "") ?? "",
    source: "Google Books" as const,
    cover: v.imageLinks?.smallThumbnail?.replace(/^http:/, "https:") ?? "",
    lang: v.language?.slice(0, 2),
  }));
}

// Polish National Library: the best source for Polish editions. Used for barcode (ISBN) lookups only.
async function nationalLibrary(isbn: string): Promise<Found[]> {
  const data = await get(`https://data.bn.org.pl/api/institutions/bibs.json?limit=5&isbnIssn=${isbn}`);
  type Bib = { title?: string; author?: string; language?: string };
  const bibs: Bib[] = data.bibs ?? [];
  // A Polish barcode (978-83) should show the Polish edition first, not a translation that lists the same number.
  if (isbn.startsWith("97883")) bibs.sort((a, b) => Number(b.language === "polski") - Number(a.language === "polski"));
  return bibs.slice(0, 2).flatMap((b) => {
    const { title, author } = parseBib(b);
    return title ? [{ title, author, isbn, url: "", source: "Biblioteka Narodowa" as const, cover: "", lang: codes[b.language ?? ""] }] : [];
  });
}

// German and French editions, from the library of the country the barcode belongs to. Free, no key.
async function germanOrFrench(isbn: string): Promise<Found[]> {
  const german = isbn.startsWith("9783");
  if (!german && !/^(9782|97910)/.test(isbn)) return [];
  const url = german
    ? `https://services.dnb.de/sru/dnb?version=1.1&operation=searchRetrieve&recordSchema=oai_dc&maximumRecords=2&query=num%3D${isbn}`
    : `https://catalogue.bnf.fr/api/SRU?version=1.2&operation=searchRetrieve&recordSchema=dublincore&maximumRecords=2&query=${encodeURIComponent(`bib.isbn adj "${isbn}"`)}`;
  const source = german ? ("Deutsche Nationalbibliothek" as const) : ("Bibliothèque nationale de France" as const);
  return parseDc(await (await request(url)).text()).map((b) => ({ ...b, isbn, url: "", source, cover: "" }));
}

/** Catalogue cards read "Title : subtitle / statement" and "Surname, Name (born- ) ...". */
export function parseBib(bib: { title?: string; author?: string }) {
  const title = (bib.title ?? "").split(" / ")[0].split(" : ")[0].trim().slice(0, 300);
  const name = /^([^,()]+), ([^,().]+)/.exec(bib.author ?? "");
  return { title, author: name ? `${name[2].trim()} ${name[1].trim()}` : "" };
}

const small = new Set("a an and the of for to in on и в во на с со по о об от до из за к у для не а та і й з із зі що як w we z ze na do od dla o i u po und der die das für von zu im mit de la le les et des du en".split(" "));

/** How many of the typed words a result really contains: catalogues also return loosely related books. */
/** One catalogue sends "Несб±" for "Несбё": a broken ё after a Cyrillic letter. */
export const mend = (text: string) => text.replace(/(?<=\p{Script=Cyrillic})±/gu, "ё");

export function matched(q: string, book: { title: string; author: string; also?: string }) {
  const text = plain(`${book.title} ${book.author} ${book.also ?? ""}`);
  const words = plain(q).split(" ");
  // "For", "and", "the" are in half of all titles and must not outweigh the words that name the book.
  const telling = words.filter((word) => !small.has(word));
  return (telling.length ? telling : words).filter((word) => text.includes(word)).length;
}

/** Only the results that contain the most of the typed words; none when nothing contains any: a half-typed word brings junk. */
export function closest(q: string, results: Found[], locale?: string) {
  const best = Math.max(0, ...results.map((r) => matched(q, r)));
  if (!best) return [];
  const found = results.filter((r) => matched(q, r) === best);
  // The reader's language first, then editions with a picture; each book once.
  const rank = (r: Found) => (r.cover ? 0 : 2) + (locale && r.lang === locale ? 0 : 1);
  return unique([...found].sort((a, b) => rank(a) - rank(b)));
}

/** Google keeps the subtitle apart. It joins the title only when the reader typed words from it. */
export function fullTitle(q: string, title: string, subtitle?: string) {
  if (!subtitle || matched(q, { title: `${title} ${subtitle}`, author: "" }) <= matched(q, { title, author: "" })) return title;
  return `${title.replace(/[.:]$/, "")}: ${subtitle}`;
}

// A link, an address or a long number in a "title" is not a book's name.
const personal = /@|https?:|www\.|\d{6,}/i;

/** Puts what readers typed by hand next to the catalogues' answers, by the same word matching. */
export function withTyped(q: string, found: Found[], typed: { title: string; author: string }[], locale?: string) {
  const ours = typed.filter((b) => !personal.test(`${b.title} ${b.author}`) && matched(q, b))
    .map((b) => ({ title: b.title, author: b.author, isbn: "", url: "", source: "BamBookClub" as const, cover: "" }));
  return ours.length ? closest(q, [...ours, ...found], locale) : found;
}

/** Results from whichever catalogue answers; `failed` only when both are unavailable. */
export async function searchBooks(q: string, locale?: string) {
  const isbn = toIsbn(q);
  const answers = await Promise.allSettled(
    isbn
      ? [nationalLibrary(isbn), openLibrary(isbn, locale), googleBooks(`isbn:${isbn}`), germanOrFrench(isbn)]
      : // the star lets a half-typed last word match
        [openLibrary(/\p{L}{3}$/u.test(q) ? `${q}*` : q, locale), googleBooks(q)],
  );
  answers.forEach((a) => a.status === "rejected" && console.error("book search", String(a.reason)));
  const lists = answers.map((a) => (a.status === "fulfilled" ? a.value : []));
  // Interleave so every source is visible near the top.
  const longest = Math.max(...lists.map((l) => l.length), 0);
  const results = Array.from({ length: longest }, (_, i) => lists.flatMap((l) => l[i] ?? [])).flat()
    // A catalogue may send anything: only a record with a name in words goes further.
    .filter((r) => typeof r.title === "string" && r.title)
    .map((r) => ({ ...r, title: mend(r.title), author: mend(String(r.author ?? "")), also: typeof r.also === "string" ? r.also : undefined, ...(isbn && { isbn }) }));
  return { results: isbn ? oneBarcode(results) : closest(q, results, locale), failed: answers.slice(0, isbn && !/^(9782|9783|97910)/.test(isbn) ? 3 : undefined).every((a) => a.status === "rejected") };
}

/** A stable spine colour per title, so a book looks the same every visit. */
export function spine(title: string) {
  const colors = ["#2f6b4f", "#55742a", "#8a6a12", "#3f7d5a", "#657a2c", "#1f4a37"];
  return colors[[...title].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % colors.length];
}

/** A cover may only come from the two catalogues we search; anything else is dropped. */
export function coverUrl(value: string): string | null {
  const url = value.replace(/^http:/, "https:").replace(/-S\.jpg$/, "-M.jpg");
  return url.length <= 1000 && /^https:\/\/(covers\.openlibrary\.org|books\.google\.com)\//.test(url) ? url : null;
}

// Study guides, summaries and comics are sold under the book's own name.
const notTheBook = /analiza|analysis|summary|study guide|streszczenie|opracowanie|zusammenfassung|fiche de lecture|analyse|краткое содержание|анализ|аналіз|graphic novel|графический роман|графічний роман|на английском|англійською мовою|parallel text/giu;

/** A cover for a book already on the shelf. Only an exact title (or title plus subtitle) counts, so no stranger's cover appears. */
export function pickCover(title: string, results: Found[], locale?: string): string | null {
  const wanted = plain(title);
  const asked = title.match(notTheBook);
  const fit = results.filter((r) => coverUrl(r.cover) && (asked || !`${r.title} ${r.also ?? ""}`.match(notTheBook)));
  // Some titles are the same in several languages: the reader's own edition comes first.
  if (locale) fit.sort((a, b) => Number(b.lang === locale) - Number(a.lang === locale));
  const found = fit.find((r) => plain(r.title) === wanted) ?? fit.find((r) => plain(r.title).startsWith(`${wanted} `));
  return found ? coverUrl(found.cover) : null;
}

/** How long a book is, by a catalogue record of the same title and writer; null when none says. */
export async function findPages(title: string, author: string | null, isbn: string | null): Promise<number | null> {
  const key = process.env.GOOGLE_BOOKS_API_KEY;
  const q = isbn ? `isbn:${isbn}` : `${title} ${author ?? ""}`.trim();
  const fits = (t: unknown, writers: unknown) => typeof t === "string" && sameBook({ title, author }, { title: t, author: Array.isArray(writers) ? writers.join(", ") : "" });
  const sane = (n: unknown) => typeof n === "number" && n >= 10 && n <= 20000;
  let failed: unknown;
  const google = await get(`https://www.googleapis.com/books/v1/volumes?maxResults=10&q=${encodeURIComponent(q)}${key ? `&key=${key}` : ""}`).catch((e) => { failed = e; });
  for (const item of google?.items ?? []) {
    const v = item?.volumeInfo;
    if (v && fits(v.title, v.authors) && sane(v.pageCount)) return v.pageCount;
  }
  const open = await get(`https://openlibrary.org/search.json?limit=10&fields=title,author_name,number_of_pages_median&q=${encodeURIComponent(q)}`).catch((e) => { failed = e; });
  for (const d of open?.docs ?? []) if (d && fits(d.title, d.author_name) && sane(d.number_of_pages_median)) return d.number_of_pages_median;
  // A silent catalogue is not an answer: the caller reports it and asks again later.
  if (failed) throw failed;
  return null;
}

type Named = { title: string; author: string };
const three: Record<string, string> = { uk: "ukr", pl: "pol", ru: "rus", en: "eng", de: "ger", fr: "fre" };

/**
 * The cover of a well-known book in one language only: the edition has to say it is in that language
 * and be by that writer. Null rather than another language's picture.
 */
export async function ownCover(local: Named & { isbn?: string }, english: Named, locale: string, elsewhere: string[] = []): Promise<string | null> {
  const writers = [local, english].map((b) => plain(b.author).split(" ").pop()!);
  // Writers are spelled many ways: a title of several words, exactly as the reader's edition has it, is enough.
  const long = plain(local.title).includes(" ");
  // Catalogues often file an edition under the wrong language; a title only this language has settles it.
  const only = elsewhere.length > 0 && !elsewhere.some((title) => plain(title) === plain(local.title));
  const theirs = (r: Found) => !r.borrowed && (r.lang === locale || (only && plain(r.title) === plain(local.title)));
  const written = (r: Found) => writers.some((w) => plain(r.author).includes(w));
  const names = (r: Found) => theirs(r) && (written(r) || (long && plain(r.title) === plain(local.title)));
  const pick = (results: Found[]) => pickCover(local.title, results.filter(names));
  const quiet = (search: Promise<Found[]>) => search.catch((error) => (console.error("top cover", String(error)), [] as Found[]));
  // An edition number names one printing, whatever language the catalogue files it under. The title
  // still has to match, so a mistaken number brings nothing.
  if (local.isbn) {
    for (const search of [() => googleBooks(`isbn:${local.isbn}`), () => openLibrary(local.isbn!, locale)]) {
      const exact = pickCover(local.title, await quiet(search()));
      if (exact) return exact;
    }
  }
  // Google answers differently when the language is demanded, when it is not and when only the title is asked.
  const asks: [string, string?][] = [[`${local.title} ${local.author}`, locale], [`${local.title} ${local.author}`], [local.title, locale]];
  for (const [q, restrict] of asks) {
    const google = pick(await quiet(googleBooks(q, restrict)));
    if (google) return google;
  }
  const titled = pick(await quiet(openLibrary(local.title, locale)));
  if (titled) return titled;
  // Then by the original title: Open Library names the translation itself.
  const editions = (await quiet(openLibrary(`${english.title} ${english.author} language:${three[locale]}`, locale))).filter(theirs);
  return pick(editions) ?? editions.filter((r) => written(r) && plain(r.also ?? "") === plain(english.title) && !`${r.title} ${r.also}`.match(notTheBook)).map((r) => coverUrl(r.cover)).find(Boolean) ?? null;
}

const clean = (html: string) =>
  html.replace(/<br\s*\/?>|<\/p>/gi, "\n").replace(/<[^>]*>/g, "").replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&amp;", "&").replace(/\n{3,}/g, "\n\n").trim();

/** What a book is about, asked from the catalogues when its page is opened. Empty when none of them says; throws when they cannot be asked. */
export async function describe(book: { title: string; author?: string | null; legal_url?: string | null }): Promise<string> {
  const key = process.env.GOOGLE_BOOKS_API_KEY;
  const google = `https://www.googleapis.com/books/v1/volumes`;
  const link = book.legal_url ? new URL(book.legal_url) : null;
  if (link?.hostname === "openlibrary.org") {
    const { description } = await get(`${link.origin}${link.pathname}.json`);
    const text = clean(String(description?.value ?? description ?? ""));
    if (text) return text;
  }
  const id = link?.hostname.includes("google") ? link.searchParams.get("id") : null;
  if (id) {
    const { volumeInfo } = await get(`${google}/${encodeURIComponent(id)}${key ? `?key=${key}` : ""}`);
    if (volumeInfo?.description) return clean(volumeInfo.description);
  }
  const data = await get(`${google}?maxResults=8&q=${encodeURIComponent(`${book.title} ${book.author ?? ""}`)}${key ? `&key=${key}` : ""}`);
  const wanted = plain(book.title);
  type Volume = { volumeInfo: { title: string; description?: string } };
  const found = (data.items ?? []).find(({ volumeInfo: v }: Volume) => v?.description && v.title && `${plain(v.title)} `.startsWith(`${wanted} `));
  return found ? clean(found.volumeInfo.description) : "";
}
