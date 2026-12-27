import type { Locale } from "@/lib/i18n";

/** Words for changing many books at once and for the yearly goal. "{n}", "{y}" and "{of}" are numbers. */
type Words = { many: string; cancel: string; all: string; chosen: string; year: string; genre: string; apply: string; month: string; monthRead: string; set: string; goal: string; progress: string; done: string; onTrack: string; behind: string; change: string; save: string; hint: string };
const w = (v: string): Words => {
  const [many, cancel, all, chosen, year, genre, apply, set, goal, progress, done, onTrack, behind, change, save, hint, month, monthRead] = v.split("|");
  return { many, cancel, all, chosen, year, genre, apply, set, goal, progress, done, onTrack, behind, change, save, hint, month, monthRead };
};
export const bulkWords: Record<Locale, Words> = {
  uk: w("Змінити кілька|Скасувати|Вибрати всі|Вибрано: {n}|Рік: не міняти|Жанр: не міняти|Застосувати|Поставити ціль на рік|Ціль на {y}|{n} з {of}|Ціль виконано!|Ви в графіку|Відстаєте від графіка на {n}|Змінити ціль|Зберегти|Скільки книг на рік? 0 прибирає ціль.|Місяць: не міняти|Місяць прочитання"),
  pl: w("Zmień kilka|Anuluj|Zaznacz wszystkie|Zaznaczone: {n}|Rok: bez zmian|Gatunek: bez zmian|Zastosuj|Ustaw cel na rok|Cel na {y}|{n} z {of}|Cel osiągnięty!|Idziesz zgodnie z planem|Do planu brakuje: {n}|Zmień cel|Zapisz|Ile książek w roku? 0 usuwa cel.|Miesiąc: bez zmian|Miesiąc przeczytania"),
  en: w("Edit several|Cancel|Select all|Selected: {n}|Year: keep|Genre: keep|Apply|Set a yearly goal|Goal for {y}|{n} of {of}|Goal reached!|You're on track|Behind schedule by {n}|Change goal|Save|How many books a year? 0 removes the goal.|Month: keep|Month read"),
  ru: w("Изменить несколько|Отмена|Выбрать все|Выбрано: {n}|Год: не менять|Жанр: не менять|Применить|Поставить цель на год|Цель на {y}|{n} из {of}|Цель выполнена!|Вы идёте по графику|Отстаёте от графика на {n}|Изменить цель|Сохранить|Сколько книг в год? 0 убирает цель.|Месяц: не менять|Месяц прочтения"),
  de: w("Mehrere ändern|Abbrechen|Alle wählen|Gewählt: {n}|Jahr: unverändert|Genre: unverändert|Anwenden|Jahresziel setzen|Ziel für {y}|{n} von {of}|Ziel erreicht!|Du liegst im Plan|Rückstand auf den Plan: {n}|Ziel ändern|Speichern|Wie viele Bücher im Jahr? 0 entfernt das Ziel.|Monat: unverändert|Gelesen im Monat"),
  fr: w("Modifier plusieurs|Annuler|Tout choisir|Sélection : {n}|Année : inchangée|Genre : inchangé|Appliquer|Fixer un objectif annuel|Objectif {y}|{n} sur {of}|Objectif atteint !|Vous êtes dans les temps|Retard sur le rythme : {n}|Changer l'objectif|Enregistrer|Combien de livres par an ? 0 supprime l'objectif.|Mois : inchangé|Mois de lecture"),
};

/** Books expected to be finished by this day for the goal to be met by the end of the year. */
export function expected(goal: number, now: Date) {
  const start = Date.UTC(now.getUTCFullYear(), 0, 1), end = Date.UTC(now.getUTCFullYear() + 1, 0, 1);
  return Math.floor((goal * (now.getTime() - start)) / (end - start));
}

/** The twelve months by name, for a list to choose from. */
export const monthNames = (locale: string) => {
  const name = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" });
  return Array.from({ length: 12 }, (_, i): [string, string] => [String(i + 1).padStart(2, "0"), name.format(new Date(Date.UTC(2026, i, 1)))]);
};
