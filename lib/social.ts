import type { Locale } from "@/lib/i18n";

const keys = [
  "clubs", "newClub", "clubName", "create", "noClubs", "invite", "copied", "members", "write", "spoilerBox",
  "send", "spoiler", "leave", "removeClub", "removeClubHint", "join", "joinHint", "signInFirst",
  "friends", "inviteFriend", "addFriendHint", "addFriend", "requests", "accept", "decline", "waiting",
  "noFriends", "removeFriend", "forYou", "recommend", "message", "sent", "addToMine", "dismiss", "yourself", "reader", "shareApp",
  "now", "bookName", "meeting", "mine", "save", "plan",
] as const;
export type Words = Record<(typeof keys)[number], string>;
const w = (v: string[]) => Object.fromEntries(keys.map((k, i) => [k, v[i]])) as Words;

export const social: Record<Locale, Words> = {
  uk: w(["Клуби", "Новий клуб", "Назва клубу", "Створити", "Клубів поки немає. Створіть свій або відкрийте посилання-запрошення.", "Запросити в клуб", "Посилання скопійовано", "Учасники", "Ваше повідомлення", "Це спойлер",
    "Надіслати", "Спойлер — натисніть, щоб показати", "Вийти з клубу", "Видалити клуб", "Клуб і всі повідомлення в ньому буде видалено.", "Вступити до клубу", "Вас запрошують у книжковий клуб.", "Спочатку увійдіть на головній сторінці, а потім відкрийте це посилання ще раз.",
    "Друзі", "Запросити друга", "Вас запрошують у друзі. Друг побачить ваше ім'я.", "Додати в друзі", "Хочуть дружити", "Прийняти", "Відхилити", "Чекає на відповідь",
    "Друзів поки немає. Надішліть другові запрошення.", "Прибрати з друзів", "Вам радять", "Порадити другові в застосунку", "Кілька слів (необов'язково)", "Надіслано", "Додати в мої книги", "Прибрати", "Це ваше власне посилання. Надішліть його другові.", "Читач", "Поділитися застосунком", "Зараз читаємо", "Яку книжку читаємо", "Наступна зустріч", "Скільки в мене прочитано", "Зберегти", "Книжка і зустріч"]),
  pl: w(["Kluby", "Nowy klub", "Nazwa klubu", "Utwórz", "Nie masz jeszcze klubów. Załóż własny lub otwórz link z zaproszeniem.", "Zaproś do klubu", "Link skopiowany", "Członkowie", "Twoja wiadomość", "To spoiler",
    "Wyślij", "Spoiler — kliknij, aby pokazać", "Opuść klub", "Usuń klub", "Klub i wszystkie jego wiadomości zostaną usunięte.", "Dołącz do klubu", "Masz zaproszenie do klubu książki.", "Najpierw zaloguj się na stronie głównej, a potem otwórz ten link jeszcze raz.",
    "Znajomi", "Zaproś znajomego", "Masz zaproszenie do znajomych. Ta osoba zobaczy Twoje imię.", "Dodaj do znajomych", "Zaproszenia", "Przyjmij", "Odrzuć", "Czeka na odpowiedź",
    "Nie masz jeszcze znajomych. Wyślij komuś zaproszenie.", "Usuń ze znajomych", "Polecane dla Ciebie", "Poleć znajomemu w aplikacji", "Kilka słów (opcjonalnie)", "Wysłano", "Dodaj do moich książek", "Usuń", "To Twój własny link. Wyślij go znajomemu.", "Czytelnik", "Udostępnij aplikację", "Teraz czytamy", "Jaką książkę czytamy", "Następne spotkanie", "Ile już przeczytane", "Zapisz", "Książka i spotkanie"]),
  en: w(["Clubs", "New club", "Club name", "Create", "No clubs yet. Start one or open an invitation link.", "Invite to the club", "Link copied", "Members", "Your message", "This is a spoiler",
    "Send", "Spoiler — tap to reveal", "Leave club", "Delete club", "The club and all its messages will be deleted.", "Join the club", "You are invited to a book club.", "Sign in on the home page first, then open this link again.",
    "Friends", "Invite a friend", "You are invited to be friends. They will see your name.", "Add friend", "Friend requests", "Accept", "Decline", "Waiting for a reply",
    "No friends yet. Send someone an invitation.", "Remove friend", "Recommended to you", "Recommend to a friend in the app", "A few words (optional)", "Sent", "Add to my books", "Dismiss", "This is your own link. Send it to a friend.", "Reader", "Share the app", "Reading now", "Which book we are reading", "Next meeting", "How far I am", "Save", "Book and meeting"]),
  ru: w(["Клубы", "Новый клуб", "Название клуба", "Создать", "Клубов пока нет. Создайте свой или откройте ссылку-приглашение.", "Пригласить в клуб", "Ссылка скопирована", "Участники", "Ваше сообщение", "Это спойлер",
    "Отправить", "Спойлер — нажмите, чтобы показать", "Выйти из клуба", "Удалить клуб", "Клуб и все сообщения в нём будут удалены.", "Вступить в клуб", "Вас приглашают в книжный клуб.", "Сначала войдите на главной странице, а потом откройте эту ссылку ещё раз.",
    "Друзья", "Пригласить друга", "Вас приглашают в друзья. Друг увидит ваше имя.", "Добавить в друзья", "Хотят дружить", "Принять", "Отклонить", "Ждёт ответа",
    "Друзей пока нет. Отправьте другу приглашение.", "Убрать из друзей", "Вам советуют", "Посоветовать другу в приложении", "Пара слов (необязательно)", "Отправлено", "Добавить в мои книги", "Убрать", "Это ваша собственная ссылка. Отправьте её другу.", "Читатель", "Поделиться приложением", "Сейчас читаем", "Какую книгу читаем", "Следующая встреча", "Сколько у меня прочитано", "Сохранить", "Книга и встреча"]),
  de: w(["Clubs", "Neuer Club", "Name des Clubs", "Erstellen", "Noch keine Clubs. Gründe einen oder öffne einen Einladungslink.", "In den Club einladen", "Link kopiert", "Mitglieder", "Deine Nachricht", "Das ist ein Spoiler",
    "Senden", "Spoiler — zum Anzeigen tippen", "Club verlassen", "Club löschen", "Der Club und alle Nachrichten werden gelöscht.", "Dem Club beitreten", "Du bist in einen Buchclub eingeladen.", "Melde dich zuerst auf der Startseite an und öffne dann diesen Link noch einmal.",
    "Freunde", "Freund einladen", "Du hast eine Freundschaftseinladung. Die Person sieht deinen Namen.", "Als Freund hinzufügen", "Anfragen", "Annehmen", "Ablehnen", "Wartet auf Antwort",
    "Noch keine Freunde. Schick jemandem eine Einladung.", "Freund entfernen", "Für dich empfohlen", "In der App einem Freund empfehlen", "Ein paar Worte (optional)", "Gesendet", "Zu meinen Büchern", "Entfernen", "Das ist dein eigener Link. Schick ihn einem Freund.", "Leser", "App teilen", "Wir lesen gerade", "Welches Buch lesen wir", "Nächstes Treffen", "Wie weit ich bin", "Speichern", "Buch und Treffen"]),
  fr: w(["Clubs", "Nouveau club", "Nom du club", "Créer", "Aucun club pour l'instant. Créez le vôtre ou ouvrez un lien d'invitation.", "Inviter au club", "Lien copié", "Membres", "Votre message", "C'est un spoiler",
    "Envoyer", "Spoiler — touchez pour afficher", "Quitter le club", "Supprimer le club", "Le club et tous ses messages seront supprimés.", "Rejoindre le club", "Vous êtes invité dans un club de lecture.", "Connectez-vous d'abord sur la page d'accueil, puis rouvrez ce lien.",
    "Amis", "Inviter un ami", "Vous avez une invitation d'ami. Cette personne verra votre nom.", "Ajouter en ami", "Demandes", "Accepter", "Refuser", "En attente de réponse",
    "Pas encore d'amis. Envoyez une invitation.", "Retirer des amis", "On vous conseille", "Conseiller à un ami dans l'application", "Quelques mots (facultatif)", "Envoyé", "Ajouter à mes livres", "Retirer", "C'est votre propre lien. Envoyez-le à un ami.", "Lecteur", "Partager l'application", "En ce moment", "Quel livre nous lisons", "Prochaine rencontre", "Où j'en suis", "Enregistrer", "Livre et rencontre"]),
};
