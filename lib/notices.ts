import type { Locale } from "./i18n";

/** Kinds of notifications a reader can switch off; the names are the ones lib/d1/data.ts looks for. */
export const kinds = ["swap", "wanted", "reactions", "friends"] as const;

type Words = Record<"title" | "swap" | "wanted" | "reactions" | "friends" | "save", string>;

export const noticeWords: Record<Locale, Words> = {
  uk: {"title": "Налаштування сповіщень", "swap": "Обмін: повідомлення та запити", "wanted": "Книга з вашого списку", "reactions": "Відгуки друзів", "friends": "Можливі друзі", "save": "Зберегти"},
  pl: {"title": "Ustawienia powiadomień", "swap": "Wymiana: wiadomości i prośby", "wanted": "Książka z twojej listy", "reactions": "Reakcje znajomych", "friends": "Możliwi znajomi", "save": "Zapisz"},
  en: {"title": "Notification settings", "swap": "Swaps: messages and requests", "wanted": "A book from your list", "reactions": "Friends' reactions", "friends": "Possible friends", "save": "Save"},
  ru: {"title": "Настройка уведомлений", "swap": "Обмен: сообщения и запросы", "wanted": "Книга из вашего списка", "reactions": "Отклики друзей", "friends": "Возможные друзья", "save": "Сохранить"},
  de: {"title": "Benachrichtigungseinstellungen", "swap": "Tausch: Nachrichten und Anfragen", "wanted": "Ein Buch von deiner Liste", "reactions": "Reaktionen von Freunden", "friends": "Mögliche Freunde", "save": "Speichern"},
  fr: {"title": "Réglages des notifications", "swap": "Échanges : messages et demandes", "wanted": "Un livre de votre liste", "reactions": "Réactions des amis", "friends": "Amis possibles", "save": "Enregistrer"},
};
