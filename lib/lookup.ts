import { pickCover, searchBooks } from "@/lib/books";

/** The catalogue cover for a title, if one is sure enough. */
export async function lookUp(title: string, author: string | null, locale?: string) {
  const first = pickCover(title, (await searchBooks(`${title} ${author ?? ""}`.trim(), locale)).results, locale);
  // Catalogues may spell the author in another alphabet. A long title alone is still safe to ask by.
  if (first || !author || title.trim().split(/\s+/).length < 3) return first;
  return pickCover(title, (await searchBooks(title, locale)).results, locale);
}
