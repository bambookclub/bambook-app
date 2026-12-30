import type { Locale } from "@/lib/i18n";

/** Words for putting right what a reader has added. */
type Words = { noPhoto: string; minutes: string; marks: string; rename: string; clubName: string; addTo: string };

const w = ([noPhoto, minutes, marks, rename, clubName, addTo]: string[]): Words => ({ noPhoto, minutes, marks, rename, clubName, addTo });

export const fix: Record<Locale, Words> = {
  uk: w(["Прибрати моє фото", "Час читання, хвилин", "Відмітки сторінок", "Перейменувати", "Назва клубу", "Додати в «{s}»"]),
  pl: w(["Usuń moje zdjęcie", "Czas czytania, minuty", "Zapisane strony", "Zmień nazwę", "Nazwa klubu", "Dodaj do „{s}”"]),
  en: w(["Remove my photo", "Reading time, minutes", "Page marks", "Rename", "Club name", "Add to “{s}”"]),
  ru: w(["Убрать моё фото", "Время чтения, минут", "Отметки страниц", "Переименовать", "Название клуба", "Добавить в «{s}»"]),
  de: w(["Mein Foto entfernen", "Lesezeit, Minuten", "Seitenstände", "Umbenennen", "Name des Clubs", "Zu „{s}“ hinzufügen"]),
  fr: w(["Retirer ma photo", "Temps de lecture, minutes", "Pages notées", "Renommer", "Nom du club", "Ajouter à « {s} »"]),
};
