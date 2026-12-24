type Rated = { id: string; rating: number | string | null };

/**
 * The reader's own order of their best books. A book they have not placed yet goes in by its rating:
 * above the first placed book that is rated lower. `books` comes sorted by rating.
 */
export function topTen<T extends Rated>(books: T[], saved: unknown): T[] {
  const ids = Array.isArray(saved) ? saved : [];
  const list = ids.flatMap((id) => books.find((b) => b.id === id) ?? []);
  for (const book of books) {
    if (list.includes(book)) continue;
    const at = list.findIndex((b) => Number(b.rating) < Number(book.rating));
    list.splice(at < 0 ? list.length : at, 0, book);
  }
  return list.slice(0, 10);
}
