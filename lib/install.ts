// How to put the app on the home screen: shown on the invitation page and sent along with the link.
const words = (title: string, android: string, iphone: string) => ({ title, android, iphone });

export const install = {
  uk: words("Як додати на головний екран", "Chrome → ⋮ → «Додати на головний екран»", "Safari → «Поділитися» → «На початковий екран»"),
  pl: words("Jak dodać do ekranu głównego", "Chrome → ⋮ → „Dodaj do ekranu głównego”", "Safari → „Udostępnij” → „Do ekranu początkowego”"),
  en: words("How to add it to your home screen", "Chrome → ⋮ → “Add to Home screen”", "Safari → Share → “Add to Home Screen”"),
  ru: words("Как добавить на главный экран", "Chrome → ⋮ → «Добавить на главный экран»", "Safari → «Поделиться» → «На экран „Домой“»"),
  de: words("So kommt die App auf den Startbildschirm", "Chrome → ⋮ → „Zum Startbildschirm hinzufügen“", "Safari → „Teilen“ → „Zum Home-Bildschirm“"),
  fr: words("Ajouter à l'écran d'accueil", "Chrome → ⋮ → « Ajouter à l'écran d'accueil »", "Safari → « Partager » → « Sur l'écran d'accueil »"),
};

export function installText(locale: string) {
  const w = install[locale as keyof typeof install] ?? install.en;
  return `${w.title}:\nAndroid: ${w.android}\niPhone: ${w.iphone}`;
}
