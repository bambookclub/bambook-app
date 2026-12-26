import type { Locale } from "./i18n";

// Stored by name, so the pictures can change without touching the database.
export const faces: Record<string, string> = { love: "❤️", bravo: "👏", fire: "🔥", tears: "😢", think: "🤔" };
export const marks = Object.keys(faces);

type Words = Record<"answer" | "word" | "send" | "remove" | "yours", string>;

export const reactionWords: Record<Locale, Words> = {
  uk: {"answer": "Відгукнутися", "word": "Кілька слів (бачить лише друг)", "send": "Надіслати", "remove": "Прибрати", "yours": "Відгуки на ваші книги"},
  pl: {"answer": "Zareaguj", "word": "Kilka słów (zobaczy tylko znajomy)", "send": "Wyślij", "remove": "Usuń", "yours": "Reakcje na twoje książki"},
  en: {"answer": "React", "word": "A few words (only your friend sees them)", "send": "Send", "remove": "Remove", "yours": "Reactions to your books"},
  ru: {"answer": "Отозваться", "word": "Пара слов (увидит только друг)", "send": "Отправить", "remove": "Убрать", "yours": "Отклики на ваши книги"},
  de: {"answer": "Reagieren", "word": "Ein paar Worte (sieht nur dein Freund)", "send": "Senden", "remove": "Entfernen", "yours": "Reaktionen auf deine Bücher"},
  fr: {"answer": "Réagir", "word": "Quelques mots (visibles par votre ami seul)", "send": "Envoyer", "remove": "Retirer", "yours": "Réactions à vos livres"},
};
