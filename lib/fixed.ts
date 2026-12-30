import type { Locale } from "@/lib/i18n";

/** What a reader who met a broken page is told once it is put right: the message and the button. */
export const fixed: Record<Locale, [string, string]> = {
  uk: ["Помилку, яка вам трапилася, виправлено. Дякуємо за терпіння!", "Прочитано"],
  pl: ["Błąd, na który trafiłeś, jest już naprawiony. Dziękujemy za cierpliwość!", "Przeczytane"],
  en: ["The error you ran into is fixed. Thank you for your patience!", "Mark as read"],
  ru: ["Ошибку, которая у вас возникла, исправили. Спасибо за терпение!", "Прочитано"],
  de: ["Der Fehler, auf den du gestoßen bist, ist behoben. Danke für deine Geduld!", "Gelesen"],
  fr: ["L'erreur que vous avez rencontrée est corrigée. Merci de votre patience !", "Lu"],
};

export const inboxTitle: Record<Locale, string> = { uk: "Сповіщення", pl: "Powiadomienia", en: "Notifications", ru: "Уведомления", de: "Benachrichtigungen", fr: "Notifications" };
