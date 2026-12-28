type Rated = { id: string; rating: number | string | null };

/**
 * The reader's own order of their best books. A book they have not placed yet goes in by its rating:
 * above the first placed book that is rated lower. `books` comes sorted by rating. Once the reader has
 * put a book in by hand (`chosen`), their list stays as they left it and only empty places are filled.
 */
export function topTen<T extends Rated>(books: T[], saved: unknown, chosen = false): T[] {
  const ids = Array.isArray(saved) ? saved : [];
  const list = ids.flatMap((id) => books.find((b) => b.id === id) ?? []);
  for (const book of books) {
    if (book.rating === null || list.includes(book)) continue;
    const at = chosen ? -1 : list.findIndex((b) => Number(b.rating) < Number(book.rating));
    list.splice(at < 0 ? list.length : at, 0, book);
  }
  return list.slice(0, 10);
}
