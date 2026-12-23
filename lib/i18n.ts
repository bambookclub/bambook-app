export const locales = ["uk", "pl", "en", "ru", "de", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

type Dict = {
  names: string; title: string; description: string; tagline: string;
  features: string[]; spoiler: string; example: string; soon: string;
  signIn: string; signOut: string; hello: string; authError: string;
};

export const dictionaries: Record<Locale, Dict> = {
  uk: { names: "Українська", title: "BamBook Club — читацький щоденник і книжковий клуб",
    description: "Приватний читацький щоденник і закриті книжкові клуби без реклами.",
    tagline: "Ваш читацький щоденник і клуб для своїх",
    features: ["Оцінки з кроком 0,5", "Приватні нотатки та цитати", "Обговорення без спойлерів", "Експорт і видалення ваших даних"],
    spoiler: "Спойлер — натисніть, щоб показати", example: "Приклад прихованого тексту.", soon: "Проєкт у розробці.",
    signIn: "Увійти через Google", signOut: "Вийти", hello: "Вітаємо", authError: "Не вдалося увійти. Спробуйте ще раз." },
  pl: { names: "Polski", title: "BamBook Club — dziennik czytelniczy i klub książki",
    description: "Prywatny dziennik czytelniczy i zamknięte kluby książki bez reklam.",
    tagline: "Twój dziennik czytelniczy i klub dla bliskich",
    features: ["Oceny co pół gwiazdki", "Prywatne notatki i cytaty", "Dyskusje bez spoilerów", "Eksport i usuwanie Twoich danych"],
    spoiler: "Spoiler — kliknij, aby pokazać", example: "Przykład ukrytego tekstu.", soon: "Projekt w budowie.",
    signIn: "Zaloguj się przez Google", signOut: "Wyloguj", hello: "Witaj", authError: "Nie udało się zalogować. Spróbuj ponownie." },
  en: { names: "English", title: "BamBook Club — reading diary and private book club",
    description: "Private reading diary and invite-only book clubs, ad-free.",
    tagline: "Your reading diary and a book club for your people",
    features: ["Half-star ratings", "Private notes and quotes", "Spoiler-safe discussions", "Export and delete your data"],
    spoiler: "Spoiler — tap to reveal", example: "An example of hidden text.", soon: "Work in progress.",
    signIn: "Sign in with Google", signOut: "Sign out", hello: "Hello", authError: "Sign-in failed. Please try again." },
  ru: { names: "Русский", title: "BamBook Club — читательский дневник и книжный клуб",
    description: "Приватный читательский дневник и закрытые книжные клубы без рекламы.",
    tagline: "Ваш читательский дневник и клуб для своих",
    features: ["Оценки с шагом 0,5", "Личные заметки и цитаты", "Обсуждения без спойлеров", "Экспорт и удаление ваших данных"],
    spoiler: "Спойлер — нажмите, чтобы показать", example: "Пример скрытого текста.", soon: "Проект в разработке.",
    signIn: "Войти через Google", signOut: "Выйти", hello: "Здравствуйте", authError: "Не удалось войти. Попробуйте ещё раз." },
  de: { names: "Deutsch", title: "BamBook Club — Lesetagebuch und privater Buchclub",
    description: "Privates Lesetagebuch und geschlossene Buchclubs ohne Werbung.",
    tagline: "Dein Lesetagebuch und ein Buchclub für deine Leute",
    features: ["Bewertungen in halben Sternen", "Private Notizen und Zitate", "Diskussionen ohne Spoiler", "Daten exportieren und löschen"],
    spoiler: "Spoiler — zum Anzeigen tippen", example: "Ein Beispiel für verborgenen Text.", soon: "In Arbeit.",
    signIn: "Mit Google anmelden", signOut: "Abmelden", hello: "Hallo", authError: "Anmeldung fehlgeschlagen. Bitte versuche es erneut." },
  fr: { names: "Français", title: "BamBook Club — journal de lecture et club privé",
    description: "Journal de lecture privé et clubs de lecture sur invitation, sans publicité.",
    tagline: "Votre journal de lecture et un club entre proches",
    features: ["Notes par demi-étoile", "Notes privées et citations", "Discussions sans spoilers", "Export et suppression de vos données"],
    spoiler: "Spoiler — touchez pour afficher", example: "Un exemple de texte masqué.", soon: "En cours de développement.",
    signIn: "Se connecter avec Google", signOut: "Se déconnecter", hello: "Bonjour", authError: "Échec de la connexion. Veuillez réessayer." },
};
