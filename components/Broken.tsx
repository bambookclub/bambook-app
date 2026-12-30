"use client";

import { useEffect } from "react";

const words: Record<string, [string, string, string]> = {
  uk: ["Виникла помилка", "Просимо вибачення. Ми вже усуваємо неполадки. Ваші книги на місці.", "Спробувати ще раз"],
  pl: ["Wystąpił błąd", "Przepraszamy. Już usuwamy usterkę. Twoje książki są na miejscu.", "Spróbuj ponownie"],
  en: ["An error occurred", "We are sorry. We are already fixing it. Your books are safe.", "Try again"],
  ru: ["Возникла ошибка", "Просим прощения. Мы уже устраняем неполадки. Ваши книги на месте.", "Попробовать ещё раз"],
  de: ["Ein Fehler ist aufgetreten", "Entschuldigung. Wir beheben das Problem bereits. Deine Bücher sind sicher.", "Noch einmal versuchen"],
  fr: ["Une erreur est survenue", "Veuillez nous excuser. Nous sommes en train de la corriger. Vos livres sont en sécurité.", "Réessayer"],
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
