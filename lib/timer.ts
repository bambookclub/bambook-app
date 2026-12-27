import type { Locale } from "./i18n";

type Words = Record<"title" | "start" | "pause" | "stop" | "total" | "hours" | "minutes" | "failed", string>;

export const timerWords: Record<Locale, Words> = {
  uk: { title: "Таймер читання", start: "Старт", pause: "Пауза", stop: "Стоп", total: "За цією книжкою: {t}", hours: "год", minutes: "хв", failed: "Не вдалося зберегти. Спробуйте ще раз." },
  pl: { title: "Stoper czytania", start: "Start", pause: "Pauza", stop: "Stop", total: "Przy tej książce: {t}", hours: "godz.", minutes: "min", failed: "Nie udało się zapisać. Spróbuj jeszcze raz." },
  en: { title: "Reading timer", start: "Start", pause: "Pause", stop: "Stop", total: "Spent on this book: {t}", hours: "h", minutes: "min", failed: "Could not save. Try again." },
  ru: { title: "Таймер чтения", start: "Старт", pause: "Пауза", stop: "Стоп", total: "За этой книгой: {t}", hours: "ч", minutes: "мин", failed: "Не получилось сохранить. Попробуйте ещё раз." },
  de: { title: "Lese-Timer", start: "Start", pause: "Pause", stop: "Stopp", total: "Mit diesem Buch: {t}", hours: "Std.", minutes: "Min.", failed: "Speichern fehlgeschlagen. Bitte noch einmal." },
  fr: { title: "Minuteur de lecture", start: "Démarrer", pause: "Pause", stop: "Arrêter", total: "Sur ce livre : {t}", hours: "h", minutes: "min", failed: "Échec de l’enregistrement. Réessayez." },
};

/** 135 minutes as "2 h 15 min". */
export function spent(minutes: number, locale: Locale) {
  const w = timerWords[locale];
  const h = Math.floor(minutes / 60);
  return [h && `${h} ${w.hours}`, (minutes % 60 || !h) && `${minutes % 60} ${w.minutes}`].filter(Boolean).join(" ");
}
