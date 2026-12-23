import type { Locale } from "@/lib/i18n";

type Words = {
  title: string; stats: string; total: string; average: string; entries: string;
  profile: string; profileHint: string; copy: string; copied: string; prompt: string;
  download: string; downloadHint: string; remove: string; removeHint: string; confirm: string; privacy: string;
};

const w = (v: string[]): Words => ({
  title: v[0], stats: v[1], total: v[2], average: v[3], entries: v[4], profile: v[5], profileHint: v[6],
  copy: v[7], copied: v[8], prompt: v[9], download: v[10], downloadHint: v[11], remove: v[12],
  removeHint: v[13], confirm: v[14], privacy: v[15],
});

export const account: Record<Locale, Words> = {
  uk: w(["Статистика і мої дані", "Статистика", "Усього книг", "Середня оцінка", "Нотаток і цитат",
    "Мій читацький профіль для ШІ", "Скопіюйте текст і вставте у ChatGPT чи інший ШІ, щоб отримати поради. Нотатки сюди не потрапляють.",
    "Скопіювати", "Скопійовано", "Ось мої книги та оцінки (з 5). Опиши мій читацький смак і порадь 5 книг, яких немає в списку.",
    "Завантажити мої дані", "Один файл з усім, що ви внесли.", "Видалити акаунт",
    "Ваші книги, нотатки та оцінки буде видалено назавжди, так само як створені вами клуби з усіма повідомленнями.", "Так, видалити все без можливості відновлення", "Конфіденційність"]),
  pl: w(["Statystyki i moje dane", "Statystyki", "Wszystkie książki", "Średnia ocena", "Notatki i cytaty",
    "Mój profil czytelnika dla AI", "Skopiuj tekst i wklej do ChatGPT lub innej AI, aby dostać polecenia. Notatki nie są dołączane.",
    "Kopiuj", "Skopiowano", "Oto moje książki i oceny (na 5). Opisz mój gust czytelniczy i poleć 5 książek spoza listy.",
    "Pobierz moje dane", "Jeden plik ze wszystkim, co dodałeś.", "Usuń konto",
    "Twoje książki, notatki i oceny zostaną usunięte na zawsze, podobnie jak założone przez Ciebie kluby ze wszystkimi wiadomościami.", "Tak, usuń wszystko bezpowrotnie", "Prywatność"]),
  en: w(["Stats and my data", "Stats", "Books in total", "Average rating", "Notes and quotes",
    "My reader profile for AI", "Copy the text into ChatGPT or another AI to get suggestions. Your notes are not included.",
    "Copy", "Copied", "Here are my books and ratings (out of 5). Describe my reading taste and suggest 5 books not on the list.",
    "Download my data", "One file with everything you have added.", "Delete account",
    "Your books, notes and ratings will be deleted for good, as will the clubs you created, with all their messages.", "Yes, delete everything permanently", "Privacy"]),
  ru: w(["Статистика и мои данные", "Статистика", "Всего книг", "Средняя оценка", "Заметок и цитат",
    "Мой читательский профиль для ИИ", "Скопируйте текст и вставьте в ChatGPT или другой ИИ, чтобы получить советы. Заметки сюда не попадают.",
    "Скопировать", "Скопировано", "Вот мои книги и оценки (из 5). Опиши мой читательский вкус и посоветуй 5 книг, которых нет в списке.",
    "Скачать мои данные", "Один файл со всем, что вы внесли.", "Удалить аккаунт",
    "Ваши книги, заметки и оценки будут удалены навсегда, как и созданные вами клубы со всеми сообщениями.", "Да, удалить всё без возможности восстановления", "Конфиденциальность"]),
  de: w(["Statistik und meine Daten", "Statistik", "Bücher insgesamt", "Durchschnittsnote", "Notizen und Zitate",
    "Mein Leserprofil für KI", "Kopiere den Text in ChatGPT oder eine andere KI, um Tipps zu bekommen. Deine Notizen sind nicht enthalten.",
    "Kopieren", "Kopiert", "Hier sind meine Bücher und Bewertungen (von 5). Beschreibe meinen Lesegeschmack und empfiehl 5 Bücher, die nicht auf der Liste stehen.",
    "Meine Daten herunterladen", "Eine Datei mit allem, was du eingetragen hast.", "Konto löschen",
    "Deine Bücher, Notizen und Bewertungen werden endgültig gelöscht, ebenso die von dir erstellten Clubs mit allen Nachrichten.", "Ja, alles unwiderruflich löschen", "Datenschutz"]),
  fr: w(["Statistiques et mes données", "Statistiques", "Livres au total", "Note moyenne", "Remarques et citations",
    "Mon profil de lecteur pour l'IA", "Collez ce texte dans ChatGPT ou une autre IA pour obtenir des conseils. Vos notes privées n'y figurent pas.",
    "Copier", "Copié", "Voici mes livres et mes notes (sur 5). Décris mes goûts de lecture et propose 5 livres absents de la liste.",
    "Télécharger mes données", "Un seul fichier avec tout ce que vous avez ajouté.", "Supprimer le compte",
    "Vos livres, remarques et notes seront supprimés définitivement, de même que les clubs que vous avez créés, avec tous leurs messages.", "Oui, tout supprimer définitivement", "Confidentialité"]),
};

// Deleting everything takes a typed word, so it cannot happen by a stray tap.
export const deleteWord: Record<Locale, { word: string; ask: string }> = {
  uk: { word: "ВИДАЛИТИ", ask: "Спочатку завантажте свої дані. Щоб видалити, впишіть слово" },
  pl: { word: "USUŃ", ask: "Najpierw pobierz swoje dane. Aby usunąć, wpisz słowo" },
  en: { word: "DELETE", ask: "Download your data first. To delete, type the word" },
  ru: { word: "УДАЛИТЬ", ask: "Сначала скачайте свои данные. Чтобы удалить, впишите слово" },
  de: { word: "LÖSCHEN", ask: "Lade zuerst deine Daten herunter. Zum Löschen tippe das Wort" },
  fr: { word: "SUPPRIMER", ask: "Téléchargez d'abord vos données. Pour supprimer, saisissez le mot" },
};
