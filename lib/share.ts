import type { Locale } from "@/lib/i18n";

// A recommendation lives entirely in its link: nothing is stored and no personal data is included.
export function sharePath(locale: Locale, book: { title: string; author?: string | null; legal_url?: string | null; rating?: number | string | null }) {
  const q = new URLSearchParams({ t: book.title.slice(0, 150) });
  if (book.author) q.set("a", book.author.slice(0, 100));
  if (book.rating) q.set("r", String(Number(book.rating)));
  if (book.legal_url) q.set("u", book.legal_url);
  return `/${locale}/r?${q}`;
}

export const share: Record<Locale, { button: string; copied: string; heading: string; start: string }> = {
  uk: { button: "Порадити другові", copied: "Посилання скопійовано", heading: "Вам радять книгу", start: "Вести свій читацький щоденник" },
  pl: { button: "Poleć znajomemu", copied: "Link skopiowany", heading: "Ktoś poleca Ci książkę", start: "Prowadź własny dziennik czytelniczy" },
  en: { button: "Recommend to a friend", copied: "Link copied", heading: "A book recommended to you", start: "Start your own reading diary" },
  ru: { button: "Посоветовать другу", copied: "Ссылка скопирована", heading: "Вам советуют книгу", start: "Вести свой читательский дневник" },
  de: { button: "Einem Freund empfehlen", copied: "Link kopiert", heading: "Eine Buchempfehlung für dich", start: "Eigenes Lesetagebuch beginnen" },
  fr: { button: "Conseiller à un ami", copied: "Lien copié", heading: "On vous conseille un livre", start: "Commencer votre journal de lecture" },
};
