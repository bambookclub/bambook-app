export const locales = ["uk", "pl", "en", "ru", "de", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

type Dict = {
  names: string; title: string; description: string; tagline: string;
  features: [title: string, text: string][];
  signIn: string; signOut: string; hello: string; authError: string;
};

export const dictionaries: Record<Locale, Dict> = {
  uk: { names: "Українська", title: "BamBookClub: безкоштовний читацький щоденник і книжковий клуб",
    description: "Безкоштовний вебзастосунок для тих, хто любить книжки: читацький щоденник, оцінки, нотатки, цитати та книжкові клуби з друзями.",
    tagline: "Ваш читацький клуб",
    features: [["Додайте книгу за мить", "Знайдіть за назвою або наведіть камеру на штрихкод."], ["Збережіть враження", "Оцінка, нотатки й цитати. Приватні нотатки бачите лише ви."], ["Діліться з друзями", "Порадьте книгу, яка вам сподобалася."]],
    signIn: "Увійти через Google", signOut: "Вийти", hello: "Вітаємо", authError: "Не вдалося увійти. Спробуйте ще раз." },
  pl: { names: "Polski", title: "BamBookClub: darmowy dziennik czytelniczy i klub książki",
    description: "Darmowa aplikacja dla miłośników książek: dziennik czytelniczy, oceny, notatki, cytaty i kluby książki z przyjaciółmi.",
    tagline: "Twój klub czytelniczy",
    features: [["Dodaj książkę w chwilę", "Znajdź po tytule albo zeskanuj kod kreskowy."], ["Zachowaj wrażenia", "Ocena, notatki i cytaty. Prywatne notatki widzisz tylko Ty."], ["Dziel się z przyjaciółmi", "Poleć książkę, która Ci się spodobała."]],
    signIn: "Zaloguj się przez Google", signOut: "Wyloguj", hello: "Witaj", authError: "Nie udało się zalogować. Spróbuj ponownie." },
  en: { names: "English", title: "BamBookClub: free reading diary and book club app",
    description: "Free web app for book lovers: reading diary, half-star ratings, notes, quotes and book clubs with friends.",
    tagline: "Your reading club",
    features: [["Add a book in seconds", "Search by title or point your camera at the barcode."], ["Keep what it gave you", "Rating, notes and quotes. Only you see your private notes."], ["Share with friends", "Recommend a book you loved."]],
    signIn: "Sign in with Google", signOut: "Sign out", hello: "Hello", authError: "Sign-in failed. Please try again." },
  ru: { names: "Русский", title: "BamBookClub: бесплатный читательский дневник и книжный клуб",
    description: "Бесплатное веб-приложение для любителей книг: читательский дневник, оценки, заметки, цитаты и книжные клубы с друзьями.",
    tagline: "Ваш читательский клуб",
    features: [["Добавьте книгу за секунды", "Найдите по названию или наведите камеру на штрихкод."], ["Сохраните впечатления", "Оценка, заметки и цитаты. Личные заметки видите только вы."], ["Делитесь с друзьями", "Порекомендуйте книгу, которая вам понравилась."]],
    signIn: "Войти через Google", signOut: "Выйти", hello: "Здравствуйте", authError: "Не удалось войти. Попробуйте ещё раз." },
  de: { names: "Deutsch", title: "BamBookClub: kostenloses Lesetagebuch und Buchclub",
    description: "Kostenlose Web-App für Bücherfreunde: Lesetagebuch, Bewertungen, Notizen, Zitate und Buchclubs mit Freunden.",
    tagline: "Dein Leseclub",
    features: [["Buch in Sekunden hinzufügen", "Nach Titel suchen oder den Strichcode scannen."], ["Eindrücke festhalten", "Bewertung, Notizen und Zitate. Private Notizen siehst nur du."], ["Mit Freunden teilen", "Empfiehl ein Buch, das dir gefallen hat."]],
    signIn: "Mit Google anmelden", signOut: "Abmelden", hello: "Hallo", authError: "Anmeldung fehlgeschlagen. Bitte versuche es erneut." },
  fr: { names: "Français", title: "BamBookClub : journal de lecture et club de lecture gratuit",
    description: "Application web gratuite pour les amoureux des livres : journal de lecture, notes, citations et clubs entre amis.",
    tagline: "Votre club de lecture",
    features: [["Ajoutez un livre en quelques secondes", "Cherchez par titre ou scannez le code-barres."], ["Gardez vos impressions", "Note, remarques et citations. Vous seul voyez vos notes privées."], ["Partagez avec vos amis", "Conseillez un livre que vous avez aimé."]],
    signIn: "Se connecter avec Google", signOut: "Se déconnecter", hello: "Bonjour", authError: "Échec de la connexion. Veuillez réessayer." },
};
