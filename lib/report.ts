import { mend } from "@/lib/books";
import { diary } from "@/lib/diary";
import type { Locale } from "@/lib/i18n";

type Row = Record<string, unknown>;
type Data = { sign_in: { email?: string }; profile?: Row | null; books?: Row[]; notes?: Row[]; wishes?: Row[]; reviews?: Row[]; posts?: Row[] };

// Everything a reader wrote is shown as text, never as a part of the page.
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const words: Record<Locale, string[]> = {
  uk: ["Мої дані", "Книжки", "Нотатки та цитати", "Список бажань", "Відгуки", "Повідомлення в клубах", "Усе інше є в повному файлі."],
  pl: ["Moje dane", "Książki", "Notatki i cytaty", "Lista życzeń", "Opinie", "Wiadomości w klubach", "Cała reszta jest w pełnym pliku."],
  en: ["My data", "Books", "Notes and quotes", "Wishlist", "Reviews", "Club messages", "Everything else is in the full file."],
  ru: ["Мои данные", "Книги", "Заметки и цитаты", "Список желаний", "Отзывы", "Сообщения в клубах", "Всё остальное есть в полном файле."],
  de: ["Meine Daten", "Bücher", "Notizen und Zitate", "Wunschliste", "Rezensionen", "Nachrichten in Clubs", "Alles Weitere steht in der vollständigen Datei."],
  fr: ["Mes données", "Livres", "Notes et citations", "Liste d'envies", "Avis", "Messages des clubs", "Le reste est dans le fichier complet."],
};

export function readable(locale: Locale, data: Data) {
  const [title, books, notes, wishes, reviews, posts, rest] = words[locale];
  const d = diary[locale];
  const text = (v: unknown) => esc(mend(String(v ?? "")));
  const titles = new Map((data.books ?? []).map((b) => [b.id, b.title]));
  const section = (name: string, items: string[]) => (items.length ? `<h2>${name} (${items.length})</h2><ul>${items.join("")}</ul>` : "");
  const book = (b: Row) => `<li><b>${text(b.title)}</b>${b.author ? ` — ${text(b.author)}` : ""}<br><small>${[
    d.statuses[b.status as keyof typeof d.statuses], b.rating && `★ ${esc(b.rating)}`, esc(b.finished_on),
  ].filter(Boolean).join(" · ")}</small></li>`;
  return `<!doctype html><html lang="${locale}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BamBookClub — ${title}</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:40rem;margin:2rem auto;padding:0 1rem}li{margin-bottom:.6rem}small{color:#555}</style>
<h1>BamBookClub — ${title}</h1>
<p>${esc(data.profile?.display_name)}<br>${esc(data.sign_in.email)}</p>
${section(books, (data.books ?? []).map(book))}
${section(notes, (data.notes ?? []).map((n) => `<li><small>${text(titles.get(n.book_id))}</small><br>${esc(n.body)}</li>`))}
${section(wishes, (data.wishes ?? []).map((w) => `<li>${text(w.title)}${w.author ? ` — ${text(w.author)}` : ""}${w.note ? `<br><small>${esc(w.note)}</small>` : ""}</li>`))}
${section(reviews, (data.reviews ?? []).map((r) => `<li><b>${text(r.title)}</b><br>${esc(r.body)}</li>`))}
${section(posts, (data.posts ?? []).map((p) => `<li>${esc(p.body)}</li>`))}
<p><small>${rest}</small></p>
`;
}
