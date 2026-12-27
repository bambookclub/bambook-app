import type { Locale } from "./i18n";

type Words = Record<"start" | "pause" | "resume" | "stop" | "total" | "hours" | "minutes" | "failed", string>;

export const timerWords: Record<Locale, Words> = {
  uk: { start: "Таймер читання", pause: "Пауза", resume: "Далі", stop: "Стоп", total: "За цією книжкою: {t}", hours: "год", minutes: "хв", failed: "Не вдалося зберегти. Спробуйте ще раз." },
  pl: { start: "Stoper czytania", pause: "Pauza", resume: "Dalej", stop: "Stop", total: "Przy tej książce: {t}", hours: "godz.", minutes: "min", failed: "Nie udało się zapisać. Spróbuj jeszcze raz." },
  en: { start: "Reading timer", pause: "Pause", resume: "Resume", stop: "Stop", total: "Spent on this book: {t}", hours: "h", minutes: "min", failed: "Could not save. Try again." },
  ru: { start: "Таймер чтения", pause: "Пауза", resume: "Дальше", stop: "Стоп", total: "За этой книгой: {t}", hours: "ч", minutes: "мин", failed: "Не получилось сохранить. Попробуйте ещё раз." },
  de: { start: "Lese-Timer", pause: "Pause", resume: "Weiter", stop: "Stopp", total: "Mit diesem Buch: {t}", hours: "Std.", minutes: "Min.", failed: "Speichern fehlgeschlagen. Bitte noch einmal." },
  fr: { start: "Minuteur de lecture", pause: "Pause", resume: "Reprendre", stop: "Arrêter", total: "Sur ce livre : {t}", hours: "h", minutes: "min", failed: "Échec de l’enregistrement. Réessayez." },
};

/** 135 minutes as "2 h 15 min". */
export function spent(minutes: number, locale: Locale) {
  const w = timerWords[locale];
  const h = Math.floor(minutes / 60);
  return [h && `${h} ${w.hours}`, (minutes % 60 || !h) && `${minutes % 60} ${w.minutes}`].filter(Boolean).join(" ");
}
