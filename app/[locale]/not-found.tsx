"use client";
import Link from "next/link";
import { useParams } from "next/navigation";

const words: Record<string, [string, string]> = {
  uk: ["Такої сторінки немає", "На головну"],
  pl: ["Nie ma takiej strony", "Na stronę główną"],
  en: ["This page does not exist", "Go to the home page"],
  ru: ["Такой страницы нет", "На главную"],
  de: ["Diese Seite gibt es nicht", "Zur Startseite"],
  fr: ["Cette page n’existe pas", "Retour à l’accueil"],
};

export default function NotFound() {
  const locale = String(useParams().locale);
  const [title, home] = words[locale] ?? words.en;
  return (
    <main>
      <h1>{title}</h1>
      <p><Link className="button" href={`/${words[locale] ? locale : "en"}`}>{home}</Link></p>
    </main>
  );
}
