// "Possible friend": the two sides of an invitation link that was opened.
const words = (title: string, opened: string, invited: string, hide: string, news: string, signNote: string) =>
  ({ title, opened, invited, hide, news, signNote });

export const maybe = {
  uk: words("Можливі друзі", "Прийшов за вашим посиланням", "Це посилання, яке ви відкривали", "Сховати", "У вас є можливий друг", "Після входу ви й автор посилання побачите нікнейми одне одного як можливих друзів."),
  pl: words("Możliwi znajomi", "Otworzył(a) Twój link", "Ten link otwierałeś/aś", "Ukryj", "Masz możliwego znajomego", "Po zalogowaniu Ty i autor linku zobaczycie swoje pseudonimy jako możliwi znajomi."),
  en: words("Possible friends", "Opened your link", "You opened this reader's link", "Hide", "You have a possible friend", "After you sign in, you and the sender of the link will see each other's nickname as a possible friend."),
  ru: words("Возможные друзья", "Пришёл по вашей ссылке", "Вы открывали ссылку этого читателя", "Скрыть", "У вас есть возможный друг", "После входа вы и автор ссылки увидите никнеймы друг друга как возможных друзей."),
  de: words("Mögliche Freunde", "Hat deinen Link geöffnet", "Diesen Link hast du geöffnet", "Ausblenden", "Du hast einen möglichen Freund", "Nach der Anmeldung seht ihr, du und der Absender des Links, gegenseitig eure Spitznamen als mögliche Freunde."),
  fr: words("Amis possibles", "A ouvert votre lien", "Vous avez ouvert le lien de ce lecteur", "Masquer", "Vous avez un ami possible", "Après la connexion, vous et l'auteur du lien verrez vos pseudos respectifs comme amis possibles."),
};
