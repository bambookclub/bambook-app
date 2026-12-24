import type { Locale } from "@/lib/i18n";

type Words = {
  shelf: string; now: string; finish: string; addBook: string; missing: string; byTitle: string;
  barcode: string; done: string; five: string; grew: string; note: string; share: string; nav: [string, string, string, string]; close: string; star: string; covers: string;
};

export const shelf: Record<Locale, Words> = {
  uk: { shelf: "Моя полиця", now: "Читаю зараз", finish: "Дочитано", addBook: "Додати книгу", missing: "Немає у списку", byTitle: "Додати лише за назвою", barcode: "Штрихкод", done: "Готово", five: "5 — змінила думки й викликала почуття", grew: "Панда підросла", note: "Нотатки", share: "Поділитися", nav: ["Полиця", "Мій рік", "Друзі", "Ще"], close: "Закрити", star: "Оцінка", covers: "Знайти обкладинки" },
  pl: { shelf: "Moja półka", now: "Teraz czytam", finish: "Przeczytane", addBook: "Dodaj książkę", missing: "Nie ma na liście", byTitle: "Dodaj tylko po tytule", barcode: "Kod kreskowy", done: "Gotowe", five: "5 — zmieniła myśli i wywołała emocje", grew: "Panda urosła", note: "Notatki", share: "Udostępnij", nav: ["Półka", "Mój rok", "Znajomi", "Więcej"], close: "Zamknij", star: "Ocena", covers: "Znajdź okładki" },
  en: { shelf: "My shelf", now: "Reading now", finish: "Finished it", addBook: "Add a book", missing: "Not in the list", byTitle: "Add by title only", barcode: "Barcode", done: "Done", five: "5 — changed how I think and feel", grew: "Your panda grew", note: "Notes", share: "Share", nav: ["Shelf", "My year", "Friends", "More"], close: "Close", star: "Rating", covers: "Find covers" },
  ru: { shelf: "Моя полка", now: "Читаю сейчас", finish: "Дочитано", addBook: "Добавить книгу", missing: "Нет в списке", byTitle: "Добавить только по названию", barcode: "Штрихкод", done: "Готово", five: "5 — изменила мысли и вызвала чувства", grew: "Панда подросла", note: "Заметки", share: "Поделиться", nav: ["Полка", "Мой год", "Друзья", "Ещё"], close: "Закрыть", star: "Оценка", covers: "Найти обложки" },
  de: { shelf: "Mein Regal", now: "Lese ich gerade", finish: "Ausgelesen", addBook: "Buch hinzufügen", missing: "Nicht in der Liste", byTitle: "Nur mit Titel hinzufügen", barcode: "Strichcode", done: "Fertig", five: "5 — hat mein Denken und Fühlen verändert", grew: "Dein Panda ist gewachsen", note: "Notizen", share: "Teilen", nav: ["Regal", "Mein Jahr", "Freunde", "Mehr"], close: "Schließen", star: "Bewertung", covers: "Cover suchen" },
  fr: { shelf: "Mon étagère", now: "En cours", finish: "Terminé", addBook: "Ajouter un livre", missing: "Pas dans la liste", byTitle: "Ajouter avec le titre seul", barcode: "Code-barres", done: "OK", five: "5 — a changé ma façon de penser et m'a ému", grew: "Votre panda a grandi", note: "Notes", share: "Partager", nav: ["Étagère", "Mon année", "Amis", "Plus"], close: "Fermer", star: "Note", covers: "Trouver les couvertures" },
};
