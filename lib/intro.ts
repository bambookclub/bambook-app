import type { Locale } from "./i18n";

/** The open "About the app" page. A new language will not build until it has its words here. */
type Intro = { name: string; title: string; text: string; open: [string, string]; faq: [string, string][] };

export const intro: Record<Locale, Intro> = {
  en: { name: "About the app", title: "Your reading diary and book club",
    text: "BamBookClub is a free web app for people who love books. Keep a reading diary, rate books with half stars, save notes and quotes, and join book clubs with friends.",
    open: ["Open it in your browser at ", " or add it to your phone's home screen."],
    faq: [["Can I read books in the app?", "No. BamBookClub is for keeping track of your reading, not for reading or downloading books."], ["Is it free?", "Yes, BamBookClub is free to use."]] },
  ru: { name: "О приложении", title: "Ваш читательский дневник и книжный клуб",
    text: "BamBookClub — бесплатное веб-приложение для тех, кто любит книги. Ведите читательский дневник, оценивайте книги с точностью до половины звезды, сохраняйте заметки и цитаты и вступайте в книжные клубы вместе с друзьями.",
    open: ["Откройте его в браузере по адресу ", " или добавьте на главный экран телефона."],
    faq: [["Можно ли читать книги в приложении?", "Нет. BamBookClub нужен, чтобы вести учёт прочитанного, а не читать или скачивать книги."], ["Это бесплатно?", "Да, BamBookClub бесплатный."]] },
  uk: { name: "Про застосунок", title: "Ваш читацький щоденник і книжковий клуб",
    text: "BamBookClub — безкоштовний вебзастосунок для тих, хто любить книжки. Ведіть читацький щоденник, оцінюйте книжки з точністю до пів зірки, зберігайте нотатки й цитати та приєднуйтеся до книжкових клубів разом із друзями.",
    open: ["Відкрийте його в браузері за адресою ", " або додайте на головний екран телефона."],
    faq: [["Чи можна читати книжки в застосунку?", "Ні. BamBookClub потрібен, щоб вести облік прочитаного, а не читати чи завантажувати книжки."], ["Це безкоштовно?", "Так, BamBookClub безкоштовний."]] },
  pl: { name: "O aplikacji", title: "Twój dziennik czytelniczy i klub książki",
    text: "BamBookClub to darmowa aplikacja internetowa dla miłośników książek. Prowadź dziennik czytelniczy, oceniaj książki z dokładnością do pół gwiazdki, zapisuj notatki i cytaty oraz dołączaj z przyjaciółmi do klubów książki.",
    open: ["Otwórz ją w przeglądarce pod adresem ", " albo dodaj do ekranu głównego telefonu."],
    faq: [["Czy w aplikacji można czytać książki?", "Nie. BamBookClub służy do zapisywania tego, co czytasz, a nie do czytania ani pobierania książek."], ["Czy to jest darmowe?", "Tak, BamBookClub jest darmowy."]] },
  de: { name: "Über die App", title: "Dein Lesetagebuch und Buchclub",
    text: "BamBookClub ist eine kostenlose Web-App für Menschen, die Bücher lieben. Führe ein Lesetagebuch, bewerte Bücher mit halben Sternen, speichere Notizen und Zitate und tritt mit Freunden Buchclubs bei.",
    open: ["Öffne sie im Browser unter ", " oder füge sie zum Startbildschirm deines Handys hinzu."],
    faq: [["Kann ich in der App Bücher lesen?", "Nein. BamBookClub ist dafür da, dein Lesen festzuhalten, nicht zum Lesen oder Herunterladen von Büchern."], ["Ist die App kostenlos?", "Ja, BamBookClub ist kostenlos."]] },
  fr: { name: "À propos de l’application", title: "Votre journal de lecture et club de lecture",
    text: "BamBookClub est une application web gratuite pour les amoureux des livres. Tenez un journal de lecture, notez les livres à la demi-étoile près, gardez vos notes et citations et rejoignez des clubs de lecture avec vos amis.",
    open: ["Ouvrez-la dans votre navigateur sur ", " ou ajoutez-la à l’écran d’accueil de votre téléphone."],
    faq: [["Peut-on lire des livres dans l’application ?", "Non. BamBookClub sert à suivre vos lectures, pas à lire ni à télécharger des livres."], ["Est-ce gratuit ?", "Oui, BamBookClub est gratuit."]] },
};
