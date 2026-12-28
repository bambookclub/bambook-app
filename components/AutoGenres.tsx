"use client";

import { useEffect } from "react";
import { fillGenres } from "@/app/[locale]/books/genres";

const store = "bb-genre-tries";
const day = 24 * 3600 * 1000;

/** Gives books their genre by itself. A book that stayed without one is asked about again after a day. */
export default function AutoGenres({ locale, ids }: { locale: string; ids: string[] }) {
  const list = ids.join();
  useEffect(() => {
    let tried: Record<string, number> = {};
    try { tried = JSON.parse(localStorage.getItem(store) ?? "{}"); } catch {}
    const todo = list.split(",").filter((id) => id && !(Date.now() - tried[id] < day)).slice(0, 30);
    if (!todo.length) return;
    todo.forEach((id) => (tried[id] = Date.now()));
    try { localStorage.setItem(store, JSON.stringify(tried)); } catch {}
    fillGenres(locale, todo).catch(() => {});
  }, [locale, list]);
  return null;
}
