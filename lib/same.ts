// Catalogues write the apostrophe of "сім'я" three ways and drop Polish accents at will.
export const plain = (value: string) => value.toLowerCase().replaceAll("ё", "е").replace(/[ʼ’']/g, " ")
  .normalize("NFD").replace(/(?<=[a-z])\p{M}+/gu, "").normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

type Book = { title: string; author?: string | null; lang?: string };

// One author is written in Cyrillic by one catalogue and in Latin letters by another.
const letters: Record<string, string> = { а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z", и: "i", і: "i", ї: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ь: "", ъ: "", ы: "i", э: "e", ю: "iu", я: "ia" };
const spelled = (word: string) => word.replace(/./gu, (c) => letters[c] ?? c).replace(/kh/g, "h").replace(/g/g, "h").replace(/w/g, "u").replace(/[yj]/g, "i").replace(/(.)\1+/g, "$1");

/** A title without the word for its kind: "Кайдашева сім'я : повість" is the same book. */
export const named = (title: string) => plain(title.replace(/\s*:\s*(повість|повесть|роман|powieść|a novel|novel|roman)\.?\s*$/iu, ""));

/** Same title and, when both name one, an author in common: catalogues spell authors differently. */
export function sameBook(a: Book, b: Book) {
  if (named(a.title) !== named(b.title)) return false;
  return sameAuthor(a, b);
}

export function sameAuthor(a: Book, b: Book) {
  const words = (name?: string | null) => plain(name ?? "").split(" ").filter((w) => w.length > 1).map(spelled);
  const one = words(a.author);
  const two = words(b.author);
  // A long surname also counts when it is glued to the word before it ("НечуйЛевицький").
  const alike = (v: string, w: string) => v === w || (Math.min(v.length, w.length) >= 7 && (v.endsWith(w) || w.endsWith(v)));
  return !one.length || !two.length || one.some((v) => two.some((w) => alike(v, w)));
}

/** Each book once per language, in the order found; a copy with a picture stands in for one without. */
export const otherLanguage = (a: Book, b: Book) => Boolean(a.lang && b.lang && a.lang !== b.lang);
export function unique<T extends Book & { cover: string }>(list: T[]): T[] {
  const kept: T[] = [];
  for (const book of list) {
    const at = kept.findIndex((k) => !otherLanguage(k, book) && sameBook(k, book));
    if (at < 0) kept.push(book);
    else if (!kept[at].cover && book.cover) kept[at] = { ...book, lang: book.lang ?? kept[at].lang };
  }
  return kept;
}

/** Editions found by one barcode: "Wiedzmin Ostatnie zyczenie" is "Ostatnie życzenie", and a
 *  library's scholarly transliteration ("Ostannê bažannâ") gives way to any readable title. */
export function oneBarcode<T extends Book & { cover: string }>(list: T[]): T[] {
  const once = unique(list);
  const readable = once.filter((b) => !(/[žčš]/i.test(b.title) && /[âêû]/i.test(b.title)));
  const books = readable.length ? readable : once;
  return books.filter((long) => !books.some((short) =>
    short !== long && named(short.title).includes(" ") && named(long.title).endsWith(` ${named(short.title)}`)
    && !otherLanguage(short, long) && sameAuthor(short, long)));
}
