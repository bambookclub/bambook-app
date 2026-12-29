"use client";

import { useEffect } from "react";

const words: Record<string, [string, string, string]> = {
  uk: ["Щось зламалося", "Спробуйте ще раз. Ваші книги на місці.", "Спробувати ще раз"],
  pl: ["Coś się zepsuło", "Spróbuj jeszcze raz. Twoje książki są na miejscu.", "Spróbuj ponownie"],
  en: ["Something broke", "Please try again. Your books are safe.", "Try again"],
  ru: ["Что-то сломалось", "Попробуйте ещё раз. Ваши книги на месте.", "Попробовать ещё раз"],
  de: ["Etwas ist schiefgelaufen", "Bitte versuche es noch einmal. Deine Bücher sind sicher.", "Noch einmal versuchen"],
  fr: ["Quelque chose s'est cassé", "Veuillez réessayer. Vos livres sont en sécurité.", "Réessayer"],
};

export default function Broken({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const lang = typeof location === "undefined" ? "en" : location.pathname.split("/")[1];
  const [title, text, again] = words[lang] ?? words.en;
  useEffect(() => {
    const page = location.pathname.replace(/\/(r|friend|join)\/[^/]+/, "/$1/:code");
    fetch("/api/oops", { method: "POST", body: JSON.stringify({ page, message: error.message, digest: error.digest }) }).catch(() => {});
  }, [error]);
  return (
    <main>
      <h1>{title}</h1>
      <p>{text}</p>
      <button className="button wide" onClick={retry}>{again}</button>
    </main>
  );
}
