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
  uk: { names: "Українська", title: "BamBook Club — читацький щоденник і книжковий клуб",
    description: "Приватний читацький щоденник і закриті книжкові клуби без реклами.",
    tagline: "Ваш читацький щоденник і клуб для своїх",
    features: [["Додайте книгу за мить", "Знайдіть за назвою або наведіть камеру на штрихкод."], ["Збережіть враження", "Оцінка, нотатки й цитати. Приватні нотатки бачите лише ви."], ["Діліться з друзями", "Порадьте книгу, яка вам сподобалася."]],
    signIn: "Увійти через Google", signOut: "Вийти", hello: "Вітаємо", authError: "Не вдалося увійти. Спробуйте ще раз." },
  pl: { names: "Polski", title: "BamBook Club — dziennik czytelniczy i klub książki",
    description: "Prywatny dziennik czytelniczy i zamknięte kluby książki bez reklam.",
    tagline: "Twój dziennik czytelniczy i klub dla bliskich",
    features: [["Dodaj książkę w chwilę", "Znajdź po tytule albo zeskanuj kod kreskowy."], ["Zachowaj wrażenia", "Ocena, notatki i cytaty. Prywatne notatki widzisz tylko Ty."], ["Dziel się z przyjaciółmi", "Poleć książkę, która Ci się spodobała."]],
    signIn: "Zaloguj się przez Google", signOut: "Wyloguj", hello: "Witaj", authError: "Nie udało się zalogować. Spróbuj ponownie." },
  en: { names: "English", title: "BamBook Club — reading diary and private book club",
    description: "Private reading diary and invite-only book clubs, ad-free.",
    tagline: "Your reading diary and a book club for your people",
    features: [["Add a book in seconds", "Search by title or point your camera at the barcode."], ["Keep what it gave you", "Rating, notes and quotes. Only you see your private notes."], ["Share with friends", "Recommend a book you loved."]],
    signIn: "Sign in with Google", signOut: "Sign out", hello: "Hello", authError: "Sign-in failed. Please try again." },
  ru: { names: "Русский", title: "BamBook Club — читательский дневник и книжный клуб",
    description: "Приватный читательский дневник и закрытые книжные клубы без рекламы.",
    tagline: "Ваш читательский дневник и клуб для своих",
    features: [["Добавьте книгу за секунды", "Найдите по названию или наведите камеру на штрихкод."], ["Сохраните впечатления", "Оценка, заметки и цитаты. Личные заметки видите только вы."], ["Делитесь с друзьями", "Порекомендуйте книгу, которая вам понравилась."]],
    signIn: "Войти через Google", signOut: "Выйти", hello: "Здравствуйте", authError: "Не удалось войти. Попробуйте ещё раз." },
  de: { names: "Deutsch", title: "BamBook Club — Lesetagebuch und privater Buchclub",
    description: "Privates Lesetagebuch und geschlossene Buchclubs ohne Werbung.",
    tagline: "Dein Lesetagebuch und ein Buchclub für deine Leute",
    features: [["Buch in Sekunden hinzufügen", "Nach Titel suchen oder den Strichcode scannen."], ["Eindrücke festhalten", "Bewertung, Notizen und Zitate. Private Notizen siehst nur du."], ["Mit Freunden teilen", "Empfiehl ein Buch, das dir gefallen hat."]],
    signIn: "Mit Google anmelden", signOut: "Abmelden", hello: "Hallo", authError: "Anmeldung fehlgeschlagen. Bitte versuche es erneut." },
  fr: { names: "Français", title: "BamBook Club — journal de lecture et club privé",
    description: "Journal de lecture privé et clubs de lecture sur invitation, sans publicité.",
    tagline: "Votre journal de lecture et un club entre proches",
    features: [["Ajoutez un livre en quelques secondes", "Cherchez par titre ou scannez le code-barres."], ["Gardez vos impressions", "Note, remarques et citations. Vous seul voyez vos notes privées."], ["Partagez avec vos amis", "Conseillez un livre que vous avez aimé."]],
    signIn: "Se connecter avec Google", signOut: "Se déconnecter", hello: "Bonjour", authError: "Échec de la connexion. Veuillez réessayer." },
};
