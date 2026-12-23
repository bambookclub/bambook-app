import type { Locale } from "@/lib/i18n";

export const statuses = ["planned", "reading", "finished", "dropped"] as const;
export type Status = (typeof statuses)[number];
export const ratings = Array.from({ length: 10 }, (_, i) => (10 - i) / 2);

type Words = {
  myBooks: string; add: string; bookTitle: string; author: string; empty: string; save: string;
  status: string; rating: string; noRating: string; note: string; quote: string; text: string;
  remove: string; confirm: string; back: string; error: string; statuses: Record<Status, string>;
};

const w = (v: string[], s: string[]): Words => ({
  myBooks: v[0], add: v[1], bookTitle: v[2], author: v[3], empty: v[4], save: v[5], status: v[6],
  rating: v[7], noRating: v[8], note: v[9], quote: v[10], text: v[11], remove: v[12], confirm: v[13],
  back: v[14], error: v[15],
  statuses: { planned: s[0], reading: s[1], finished: s[2], dropped: s[3] },
});

export const diary: Record<Locale, Words> = {
  uk: w(["Мої книги", "Додати", "Назва книги", "Автор", "Поки що порожньо. Додайте першу книгу.", "Зберегти", "Статус", "Оцінка", "Без оцінки", "Нотатка", "Цитата", "Текст", "Видалити", "Так, видалити", "Назад", "Не вдалося зберегти. Спробуйте ще раз."], ["Хочу прочитати", "Читаю", "Прочитано", "Покинуто"]),
  pl: w(["Moje książki", "Dodaj", "Tytuł książki", "Autor", "Na razie pusto. Dodaj pierwszą książkę.", "Zapisz", "Status", "Ocena", "Bez oceny", "Notatka", "Cytat", "Tekst", "Usuń", "Tak, usuń", "Wstecz", "Nie udało się zapisać. Spróbuj ponownie."], ["Chcę przeczytać", "Czytam", "Przeczytane", "Porzucone"]),
  en: w(["My books", "Add", "Book title", "Author", "Nothing here yet. Add your first book.", "Save", "Status", "Rating", "Not rated", "Note", "Quote", "Text", "Delete", "Yes, delete", "Back", "Could not save. Please try again."], ["Want to read", "Reading", "Finished", "Dropped"]),
  ru: w(["Мои книги", "Добавить", "Название книги", "Автор", "Пока пусто. Добавьте первую книгу.", "Сохранить", "Статус", "Оценка", "Без оценки", "Заметка", "Цитата", "Текст", "Удалить", "Да, удалить", "Назад", "Не удалось сохранить. Попробуйте ещё раз."], ["Хочу прочитать", "Читаю", "Прочитано", "Брошено"]),
  de: w(["Meine Bücher", "Hinzufügen", "Buchtitel", "Autor", "Noch leer. Füge dein erstes Buch hinzu.", "Speichern", "Status", "Bewertung", "Nicht bewertet", "Notiz", "Zitat", "Text", "Löschen", "Ja, löschen", "Zurück", "Speichern fehlgeschlagen. Bitte versuche es erneut."], ["Möchte ich lesen", "Lese ich", "Gelesen", "Abgebrochen"]),
  fr: w(["Mes livres", "Ajouter", "Titre du livre", "Auteur", "Rien pour l'instant. Ajoutez votre premier livre.", "Enregistrer", "Statut", "Note", "Sans note", "Remarque", "Citation", "Texte", "Supprimer", "Oui, supprimer", "Retour", "Échec de l'enregistrement. Veuillez réessayer."], ["À lire", "En cours", "Terminé", "Abandonné"]),
};
