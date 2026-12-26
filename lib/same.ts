// Catalogues write the apostrophe of "сім'я" three ways and drop Polish accents at will.
export const plain = (value: string) => value.toLowerCase().replaceAll("ё", "е").replace(/[ʼ’']/g, " ")
  .normalize("NFD").replace(/(?<=[a-z])\p{M}+/gu, "").normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

type Book = { title: string; author?: string | null };

/** A title without the word for its kind: "Кайдашева сім'я : повість" is the same book. */
const named = (title: string) => plain(title.replace(/\s*:\s*(повість|повесть|роман|powieść|a novel|novel|roman)\.?\s*$/iu, ""));

/** Same title and, when both name one, an author in common: catalogues spell authors differently. */
export function sameBook(a: Book, b: Book) {
  if (named(a.title) !== named(b.title)) return false;
  const one = plain(a.author ?? "").split(" ").filter((w) => w.length > 1);
  const two = plain(b.author ?? "").split(" ").filter((w) => w.length > 1);
  // A long surname also counts when it is glued to the word before it ("НечуйЛевицький").
  const alike = (v: string, w: string) => v === w || (Math.min(v.length, w.length) >= 7 && (v.endsWith(w) || w.endsWith(v)));
  return !one.length || !two.length || one.some((v) => two.some((w) => alike(v, w)));
}

/** Each book once, in the order found; a copy with a picture stands in for one without. */
export function unique<T extends Book & { cover: string }>(list: T[]): T[] {
  const kept: T[] = [];
  for (const book of list) {
    const at = kept.findIndex((k) => sameBook(k, book));
    if (at < 0) kept.push(book);
    else if (!kept[at].cover && book.cover) kept[at] = book;
  }
  return kept;
}
