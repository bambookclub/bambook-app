// How to put the app on the home screen: shown on the invitation page and sent along with the link.
const words = (title: string, android: string, samsung: string, iphone: string) => ({ title, android, samsung, iphone });

export const install = {
  uk: words("Як додати на головний екран", "Chrome → ⋮ → «Додати на головний екран»", "Samsung Internet → ☰ → «Додати сторінку» → «Головний екран»", "Safari → «Поділитися» → «На початковий екран»"),
  pl: words("Jak dodać do ekranu głównego", "Chrome → ⋮ → „Dodaj do ekranu głównego”", "Samsung Internet → ☰ → „Dodaj stronę” → „Ekran startowy”", "Safari → „Udostępnij” → „Do ekranu początkowego”"),
  en: words("How to add it to your home screen", "Chrome → ⋮ → “Add to Home screen”", "Samsung Internet → ☰ → “Add page to” → “Home screen”", "Safari → Share → “Add to Home Screen”"),
  ru: words("Как добавить на главный экран", "Chrome → ⋮ → «Добавить на главный экран»", "Samsung Internet → ☰ → «Добавить страницу» → «Главный экран»", "Safari → «Поделиться» → «На экран „Домой“»"),
  de: words("So kommt die App auf den Startbildschirm", "Chrome → ⋮ → „Zum Startbildschirm hinzufügen“", "Samsung Internet → ☰ → „Seite hinzufügen“ → „Startbildschirm“", "Safari → „Teilen“ → „Zum Home-Bildschirm“"),
  fr: words("Ajouter à l'écran d'accueil", "Chrome → ⋮ → « Ajouter à l'écran d'accueil »", "Samsung Internet → ☰ → « Ajouter la page » → « Écran d'accueil »", "Safari → « Partager » → « Sur l'écran d'accueil »"),
};

export function installText(locale: string) {
  const w = install[locale as keyof typeof install] ?? install.en;
  return `${w.title}:\nAndroid: ${w.android}\nSamsung: ${w.samsung}\niPhone: ${w.iphone}`;
}
