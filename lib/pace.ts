/** The reading counter: where a reader stopped, what that makes per day, and when the book would end. */
export type Mark = { book_id: string; day: string; pos: number; total: number; unit: string; fresh?: boolean | number };

/** Percent comes with up to two decimals, as e-readers show it; sums must not grow a tail. */
export const hundredths = (n: number) => Math.round(n * 100) / 100;

/** What was read on each mark's day: the step from the mark before it. A book's first mark is its starting point, unless the reader began the book that day. */
export function steps(marks: Mark[]) {
  const last = new Map<string, Mark>();
  return [...marks].sort((a, b) => a.day.localeCompare(b.day)).map((m) => {
    const before = last.get(m.book_id);
    last.set(m.book_id, m);
    return { ...m, read: before && before.unit === m.unit ? Math.max(0, hundredths(m.pos - before.pos)) : !before && m.fresh ? m.pos : 0 };
  });
}

/** Reading days left at the pace of the last five days with progress, or 0 when it cannot be said. */
export function daysLeft(marks: Mark[]) {
  const done = steps(marks);
  const last = done.at(-1);
  const recent = done.filter((m) => m.read > 0 && m.unit === last?.unit).slice(-5);
  if (!last || !recent.length || last.pos >= last.total) return 0;
  return Math.ceil((last.total - last.pos) / (recent.reduce((sum, m) => sum + m.read, 0) / recent.length));
}

/** The day the reader's own clock shows, if it is a day that can be "today" somewhere on Earth. */
export function theDay(value: string, now = Date.now()) {
  const near = [-1, 0, 1].map((d) => new Date(now + d * 86400000).toISOString().slice(0, 10));
  return near.includes(value) ? value : near[1];
}

/** The day a mark is for: today or any day of the past year, never later than "today" anywhere. */
export function logDay(value: string, now = Date.now()) {
  const at = (d: number) => new Date(now + d * 86400000).toISOString().slice(0, 10);
  return /^\d{4}-\d\d-\d\d$/.test(value) && value >= at(-366) && value <= at(1) ? value : at(0);
}

/** The name of the one place for everything about reading. */
export const hub: Record<string, string> = { uk: "Читання", pl: "Czytanie", en: "Reading", ru: "Чтение", de: "Lesen", fr: "Lecture" };

const keys = "title mark pages percent where total save at stopped today plus left days monthDays first open empty begun".split(" ");
type Words = Record<"title" | "mark" | "pages" | "percent" | "where" | "total" | "save" | "at" | "stopped" | "today" | "plus" | "left" | "days" | "monthDays" | "first" | "open" | "empty" | "begun", string>;
const words = (v: string) => Object.fromEntries(v.split("|").map((s, i) => [keys[i], s])) as Words;

export const pace: Record<string, Words> = {
  uk: words("Календар читання|Відмітити прочитане|Сторінки|Відсотки|Де зупинилися?|Усього сторінок|Зберегти|Сторінка {n} з {of}|Прочитано {n}%|Сьогодні|+{n} стор.|За такого темпу дочитаєте за днів читання: {n}|Днів із читанням у місяці: {n}|Стор. за місяць: {n}|Від цієї позначки рахуємо прочитане.|Календар читання|Тут з'являться дні, коли ви читали. Відкрийте книжку, яку читаєте, і відмітьте, де зупинилися.|Починаю цю книжку сьогодні"),
  pl: words("Kalendarz czytania|Zaznacz postęp|Strony|Procenty|Gdzie skończyłeś?|Liczba stron|Zapisz|Strona {n} z {of}|Przeczytane {n}%|Dzisiaj|+{n} str.|W tym tempie skończysz za tyle dni czytania: {n}|Dni z czytaniem w miesiącu: {n}|Strony w miesiącu: {n}|Od tego zapisu liczymy przeczytane.|Kalendarz czytania|Tu pojawią się dni, w które czytałeś. Otwórz czytaną książkę i zaznacz, gdzie skończyłeś.|Zaczynam tę książkę dzisiaj"),
  en: words("Reading calendar|Log my reading|Pages|Percent|Where did you stop?|Pages in the book|Save|Page {n} of {of}|{n}% read|Today|+{n} pages|At this pace, reading days left: {n}|Reading days this month: {n}|Pages this month: {n}|We count what you read from this mark on.|Reading calendar|The days you read will show here. Open the book you are reading and mark where you stopped.|I’m starting this book today"),
  ru: words("Календарь чтения|Отметить прочитанное|Страницы|Проценты|Где остановились?|Всего страниц|Сохранить|Страница {n} из {of}|Прочитано {n}%|Сегодня|+{n} стр.|До конца при таком темпе — дней чтения: {n}|Дней с чтением в месяце: {n}|Стр. за месяц: {n}|С этой отметки считаем прочитанное.|Календарь чтения|Здесь появятся дни, когда вы читали. Откройте книгу, которую читаете, и отметьте, где остановились.|Я начинаю эту книгу сегодня"),
  de: words("Lesekalender|Fortschritt eintragen|Seiten|Prozent|Wo bist du stehengeblieben?|Seiten im Buch|Speichern|Seite {n} von {of}|{n}% gelesen|Heute|+{n} Seiten|In diesem Tempo noch so viele Lesetage: {n}|Lesetage in diesem Monat: {n}|Seiten in diesem Monat: {n}|Ab diesem Eintrag zählen wir das Gelesene.|Lesekalender|Hier erscheinen die Tage, an denen du gelesen hast. Öffne das Buch, das du liest, und trage ein, wo du stehst.|Ich beginne dieses Buch heute"),
  fr: words("Calendrier de lecture|Noter ma lecture|Pages|Pourcentage|Où vous êtes-vous arrêté ?|Pages du livre|Enregistrer|Page {n} sur {of}|{n} % lus|Aujourd’hui|+{n} pages|À ce rythme, jours de lecture restants : {n}|Jours de lecture ce mois-ci : {n}|Pages ce mois-ci : {n}|Nous comptons à partir de cette note.|Calendrier de lecture|Les jours où vous avez lu apparaîtront ici. Ouvrez le livre en cours et notez où vous en êtes.|Je commence ce livre aujourd’hui"),
};
