import type { Locale } from "@/lib/i18n";

/** Words for putting right what a reader has added. */
type Words = { noPhoto: string; minutes: string; marks: string; rename: string; clubName: string };

const w = ([noPhoto, minutes, marks, rename, clubName]: string[]): Words => ({ noPhoto, minutes, marks, rename, clubName });

export const fix: Record<Locale, Words> = {
  uk: w(["Прибрати моє фото", "Час читання, хвилин", "Відмітки сторінок", "Перейменувати", "Назва клубу"]),
  pl: w(["Usuń moje zdjęcie", "Czas czytania, minuty", "Zapisane strony", "Zmień nazwę", "Nazwa klubu"]),
  en: w(["Remove my photo", "Reading time, minutes", "Page marks", "Rename", "Club name"]),
  ru: w(["Убрать моё фото", "Время чтения, минут", "Отметки страниц", "Переименовать", "Название клуба"]),
  de: w(["Mein Foto entfernen", "Lesezeit, Minuten", "Seitenstände", "Umbenennen", "Name des Clubs"]),
  fr: w(["Retirer ma photo", "Temps de lecture, minutes", "Pages notées", "Renommer", "Nom du club"]),
};
