export const plain = (value: string) => value.toLowerCase().replaceAll("ё", "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

type Book = { title: string; author?: string | null };

/** Same title and, when both name one, an author in common: catalogues spell authors differently. */
export function sameBook(a: Book, b: Book) {
  if (plain(a.title) !== plain(b.title)) return false;
  const one = plain(a.author ?? "").split(" ").filter((w) => w.length > 1);
  const two = plain(b.author ?? "").split(" ").filter((w) => w.length > 1);
  return !one.length || !two.length || one.some((w) => two.includes(w));
}
