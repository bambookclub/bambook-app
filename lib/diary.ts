import type { Locale } from "@/lib/i18n";

export const statuses = ["planned", "reading", "finished", "dropped"] as const;
export type Status = (typeof statuses)[number];
export const ratings = Array.from({ length: 10 }, (_, i) => (10 - i) / 2);

type Words = {
  myBooks: string; add: string; bookTitle: string; author: string; empty: string; save: string;
  status: string; rating: string; noRating: string; note: string; quote: string; text: string;
  remove: string; confirm: string; back: string; error: string;
  search: string; find: string; nothing: string; manual: string; legal: string; statuses: Record<Status, string>;
};

const w = (v: string[], s: string[], f: string[]): Words => ({
  search: f[0], find: f[1], nothing: f[2], manual: f[3], legal: f[4],
  myBooks: v[0], add: v[1], bookTitle: v[2], author: v[3], empty: v[4], save: v[5], status: v[6],
  rating: v[7], noRating: v[8], note: v[9], quote: v[10], text: v[11], remove: v[12], confirm: v[13],
  back: v[14], error: v[15],
  statuses: { planned: s[0], reading: s[1], finished: s[2], dropped: s[3] },
});

export const diary: Record<Locale, Words> = {
  uk: w(["Мої книги", "Додати", "Назва книги", "Автор", "Поки що порожньо. Додайте першу книгу.", "Зберегти", "Статус", "Оцінка", "Без оцінки", "Нотатка", "Цитата", "Текст", "Видалити", "Так, видалити", "Назад", "Не вдалося зберегти. Спробуйте ще раз."], ["Хочу прочитати", "Читаю", "Прочитано", "Покинуто"], ["Пошук за назвою або автором", "Знайти", "Нічого не знайдено. Додайте книгу вручну.", "Додати вручну", "Де знайти легально"]),
  pl: w(["Moje książki", "Dodaj", "Tytuł książki", "Autor", "Na razie pusto. Dodaj pierwszą książkę.", "Zapisz", "Status", "Ocena", "Bez oceny", "Notatka", "Cytat", "Tekst", "Usuń", "Tak, usuń", "Wstecz", "Nie udało się zapisać. Spróbuj ponownie."], ["Chcę przeczytać", "Czytam", "Przeczytane", "Porzucone"], ["Szukaj po tytule lub autorze", "Szukaj", "Nic nie znaleziono. Dodaj książkę ręcznie.", "Dodaj ręcznie", "Gdzie znaleźć legalnie"]),
  en: w(["My books", "Add", "Book title", "Author", "Nothing here yet. Add your first book.", "Save", "Status", "Rating", "Not rated", "Note", "Quote", "Text", "Delete", "Yes, delete", "Back", "Could not save. Please try again."], ["Want to read", "Reading", "Finished", "Dropped"], ["Search by title or author", "Search", "Nothing found. Add the book manually.", "Add manually", "Find it legally"]),
  ru: w(["Мои книги", "Добавить", "Название книги", "Автор", "Пока пусто. Добавьте первую книгу.", "Сохранить", "Статус", "Оценка", "Без оценки", "Заметка", "Цитата", "Текст", "Удалить", "Да, удалить", "Назад", "Не удалось сохранить. Попробуйте ещё раз."], ["Хочу прочитать", "Читаю", "Прочитано", "Брошено"], ["Поиск по названию или автору", "Найти", "Ничего не найдено. Добавьте книгу вручную.", "Добавить вручную", "Где найти легально"]),
  de: w(["Meine Bücher", "Hinzufügen", "Buchtitel", "Autor", "Noch leer. Füge dein erstes Buch hinzu.", "Speichern", "Status", "Bewertung", "Nicht bewertet", "Notiz", "Zitat", "Text", "Löschen", "Ja, löschen", "Zurück", "Speichern fehlgeschlagen. Bitte versuche es erneut."], ["Möchte ich lesen", "Lese ich", "Gelesen", "Abgebrochen"], ["Nach Titel oder Autor suchen", "Suchen", "Nichts gefunden. Füge das Buch manuell hinzu.", "Manuell hinzufügen", "Legal finden"]),
  fr: w(["Mes livres", "Ajouter", "Titre du livre", "Auteur", "Rien pour l'instant. Ajoutez votre premier livre.", "Enregistrer", "Statut", "Note", "Sans note", "Remarque", "Citation", "Texte", "Supprimer", "Oui, supprimer", "Retour", "Échec de l'enregistrement. Veuillez réessayer."], ["À lire", "En cours", "Terminé", "Abandonné"], ["Rechercher par titre ou auteur", "Rechercher", "Aucun résultat. Ajoutez le livre manuellement.", "Ajouter manuellement", "Où le trouver légalement"]),
};

export const top: Record<Locale, { title: string; empty: string }> = {
  uk: { title: "Мій топ-10", empty: "Поставте оцінки книгам, і тут з'явиться ваш топ." },
  pl: { title: "Moje top 10", empty: "Oceń książki, a pojawi się tu Twój ranking." },
  en: { title: "My top 10", empty: "Rate some books and your top list will appear here." },
  ru: { title: "Мой топ-10", empty: "Поставьте книгам оценки, и здесь появится ваш топ." },
  de: { title: "Meine Top 10", empty: "Bewerte Bücher, dann erscheint hier deine Bestenliste." },
  fr: { title: "Mon top 10", empty: "Notez des livres et votre classement apparaîtra ici." },
};

export const arrows: Record<Locale, { up: string; down: string }> = {
  uk: { up: "Вище", down: "Нижче" },
  pl: { up: "Wyżej", down: "Niżej" },
  en: { up: "Move up", down: "Move down" },
  ru: { up: "Выше", down: "Ниже" },
  de: { up: "Nach oben", down: "Nach unten" },
  fr: { up: "Monter", down: "Descendre" },
};

export const scan: Record<Locale, { button: string; hint: string; slow: string; stop: string; noCamera: string }> = {
  uk: { button: "Сканувати штрихкод", hint: "Наведіть камеру на штрихкод на звороті книги.", slow: "Не читається? Відсуньте книгу трохи далі, увімкніть світло або впишіть цифри під штрихкодом у пошук.", stop: "Закрити камеру", noCamera: "Камера недоступна. Введіть цифри під штрихкодом у пошук." },
  pl: { button: "Zeskanuj kod kreskowy", hint: "Skieruj aparat na kod z tyłu książki.", slow: "Nie czyta? Odsuń trochę książkę, zapal światło albo wpisz cyfry spod kodu w wyszukiwarkę.", stop: "Zamknij aparat", noCamera: "Aparat niedostępny. Wpisz cyfry spod kodu w wyszukiwarkę." },
  en: { button: "Scan barcode", hint: "Point the camera at the barcode on the back cover.", slow: "Not reading? Move the book a bit further, add light, or type the digits under the barcode into the search.", stop: "Close camera", noCamera: "Camera unavailable. Type the digits under the barcode into search." },
  ru: { button: "Сканировать штрихкод", hint: "Наведите камеру на штрихкод на задней обложке.", slow: "Не читается? Отодвиньте книгу чуть дальше, включите свет или впишите цифры под штрихкодом в поиск.", stop: "Закрыть камеру", noCamera: "Камера недоступна. Введите цифры под штрихкодом в поиск." },
  de: { button: "Strichcode scannen", hint: "Richte die Kamera auf den Strichcode auf der Rückseite.", slow: "Wird nicht gelesen? Halte das Buch etwas weiter weg, mach Licht oder gib die Ziffern unter dem Strichcode in die Suche ein.", stop: "Kamera schließen", noCamera: "Kamera nicht verfügbar. Gib die Ziffern unter dem Strichcode in die Suche ein." },
  fr: { button: "Scanner le code-barres", hint: "Visez le code-barres au dos du livre.", slow: "Pas de lecture ? Éloignez un peu le livre, ajoutez de la lumière ou saisissez les chiffres sous le code dans la recherche.", stop: "Fermer la caméra", noCamera: "Caméra indisponible. Saisissez les chiffres sous le code-barres dans la recherche." },
};
