import type { Locale } from "./i18n";

/** Kinds of notifications a reader can switch off; the names are the ones lib/d1/data.ts looks for. */
export const kinds = ["swap", "wanted", "reactions", "friends"] as const;

type Words = Record<"title" | "swap" | "wanted" | "reactions" | "friends" | "save", string>;

export const noticeWords: Record<Locale, Words> = {
  uk: {"title": "Налаштування сповіщень", "swap": "Обмін: повідомлення та запити", "wanted": "Книга з вашого списку", "reactions": "Коментарі друзів", "friends": "Поради друзів і нові друзі", "save": "Зберегти"},
  pl: {"title": "Ustawienia powiadomień", "swap": "Wymiana: wiadomości i prośby", "wanted": "Książka z twojej listy", "reactions": "Komentarze znajomych", "friends": "Polecenia i nowi znajomi", "save": "Zapisz"},
  en: {"title": "Notification settings", "swap": "Swaps: messages and requests", "wanted": "A book from your list", "reactions": "Friends' comments", "friends": "Recommendations and new friends", "save": "Save"},
  ru: {"title": "Настройка уведомлений", "swap": "Обмен: сообщения и запросы", "wanted": "Книга из вашего списка", "reactions": "Комментарии друзей", "friends": "Советы друзей и новые друзья", "save": "Сохранить"},
  de: {"title": "Benachrichtigungseinstellungen", "swap": "Tausch: Nachrichten und Anfragen", "wanted": "Ein Buch von deiner Liste", "reactions": "Kommentare von Freunden", "friends": "Empfehlungen und neue Freunde", "save": "Speichern"},
  fr: {"title": "Réglages des notifications", "swap": "Échanges : messages et demandes", "wanted": "Un livre de votre liste", "reactions": "Commentaires des amis", "friends": "Conseils et nouveaux amis", "save": "Enregistrer"},
};
