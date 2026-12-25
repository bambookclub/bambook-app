import type { Locale } from "@/lib/i18n";

type Words = { title: string; hint: string; placeholder: string; send: string; thanks: string; mine: string; failed: string };
const w = (v: string): Words => {
  const [title, hint, placeholder, send, thanks, mine, failed] = v.split("|");
  return { title, hint, placeholder, send, thanks, mine, failed };
};
export const feedbackWords: Record<Locale, Words> = {
  uk: w("Відгуки та побажання|Напишіть, чого бракує, що незручно або зламалося. Читає тільки автор застосунку.|Наприклад: хочу бачити…|Надіслати|Дякуємо! Повідомлення надіслано.|Ви вже писали|Не вдалося надіслати. За добу можна до 10 повідомлень."),
  pl: w("Opinie i życzenia|Napisz, czego brakuje, co jest niewygodne albo nie działa. Czyta tylko autor aplikacji.|Na przykład: chcę widzieć…|Wyślij|Dziękujemy! Wiadomość wysłana.|Twoje wiadomości|Nie udało się wysłać. Można wysłać do 10 wiadomości na dobę."),
  en: w("Feedback and wishes|Tell us what is missing, awkward or broken. Only the app's author reads it.|For example: I would like to see…|Send|Thank you! Your message is sent.|You wrote|Could not send. The limit is 10 messages a day."),
  ru: w("Отзывы и пожелания|Напишите, чего не хватает, что неудобно или сломалось. Читает только автор приложения.|Например: хочу видеть…|Отправить|Спасибо! Сообщение отправлено.|Вы уже писали|Не получилось отправить. В сутки можно до 10 сообщений."),
  de: w("Feedback und Wünsche|Schreib, was fehlt, unbequem ist oder nicht funktioniert. Nur der Autor der App liest es.|Zum Beispiel: Ich hätte gern…|Senden|Danke! Deine Nachricht ist angekommen.|Deine Nachrichten|Senden fehlgeschlagen. Höchstens 10 Nachrichten am Tag."),
  fr: w("Avis et souhaits|Dites ce qui manque, ce qui gêne ou ce qui ne marche pas. Seul l'auteur de l'application lit.|Par exemple : j'aimerais voir…|Envoyer|Merci ! Votre message est envoyé.|Vos messages|Envoi impossible. 10 messages par jour au maximum."),
};
