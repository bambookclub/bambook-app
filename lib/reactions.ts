import type { Locale } from "./i18n";

// Stored by name, so the pictures can change without touching the database.
export const faces: Record<string, string> = { love: "❤️", bravo: "👏", fire: "🔥", tears: "😢", think: "🤔" };
export const marks = Object.keys(faces);

type Words = Record<"answer" | "word" | "send" | "remove" | "yours", string>;

export const reactionWords: Record<Locale, Words> = {
  uk: {"answer": "Прокоментувати", "word": "Кілька слів (бачить лише друг)", "send": "Надіслати", "remove": "Прибрати", "yours": "Коментарі до ваших книг"},
  pl: {"answer": "Skomentuj", "word": "Kilka słów (zobaczy tylko znajomy)", "send": "Wyślij", "remove": "Usuń", "yours": "Komentarze do twoich książek"},
  en: {"answer": "Comment", "word": "A few words (only your friend sees them)", "send": "Send", "remove": "Remove", "yours": "Comments on your books"},
  ru: {"answer": "Комментировать", "word": "Пара слов (увидит только друг)", "send": "Отправить", "remove": "Убрать", "yours": "Комментарии к вашим книгам"},
  de: {"answer": "Kommentieren", "word": "Ein paar Worte (sieht nur dein Freund)", "send": "Senden", "remove": "Entfernen", "yours": "Kommentare zu deinen Büchern"},
  fr: {"answer": "Commenter", "word": "Quelques mots (visibles par votre ami seul)", "send": "Envoyer", "remove": "Retirer", "yours": "Commentaires sur vos livres"},
};
