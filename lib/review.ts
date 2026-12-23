import type { Locale } from "@/lib/i18n";

// The scale is explained so that five stars keeps its meaning. hints[0] is five stars, hints[4] is one.
export const review: Record<Locale, { needRating: string; button: string; text: string; hints: string[] }> = {
  uk: { needRating: "Поставте оцінку, щоб позначити книгу прочитаною.", button: "Поділитися відгуком", text: "Ваші враження", hints: ["Змінює думки, викликає емоції, довго не відпускає", "Дуже хороша, пораджу іншим", "Нормальна, читати було не шкода", "Слабка", "Не варто було читати"] },
  pl: { needRating: "Oceń książkę, aby oznaczyć ją jako przeczytaną.", button: "Podziel się opinią", text: "Twoje wrażenia", hints: ["Zmienia myślenie, porusza, długo zostaje w głowie", "Bardzo dobra, polecę innym", "W porządku, nie żałuję", "Słaba", "Szkoda było czytać"] },
  en: { needRating: "Rate the book to mark it as finished.", button: "Share your review", text: "What did you think?", hints: ["Changes how you think, moves you, stays with you", "Very good, I would recommend it", "Fine, no regrets", "Weak", "Not worth reading"] },
  ru: { needRating: "Поставьте оценку, чтобы отметить книгу прочитанной.", button: "Поделиться отзывом", text: "Ваши впечатления", hints: ["Меняет мысли, вызывает эмоции, долго не отпускает", "Очень хорошая, посоветую другим", "Нормальная, прочитать было не жаль", "Слабая", "Не стоило читать"] },
  de: { needRating: "Bewerte das Buch, um es als gelesen zu markieren.", button: "Meinung teilen", text: "Dein Eindruck", hints: ["Verändert dein Denken, bewegt dich, bleibt lange", "Sehr gut, ich empfehle es weiter", "In Ordnung, nicht bereut", "Schwach", "Hat sich nicht gelohnt"] },
  fr: { needRating: "Notez le livre pour le marquer comme terminé.", button: "Partager votre avis", text: "Vos impressions", hints: ["Change votre regard, émeut, reste longtemps en tête", "Très bon, je le recommande", "Correct, sans regret", "Faible", "Ne valait pas la peine"] },
};
