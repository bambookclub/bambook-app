"use client";

import { useEffect } from "react";
import { findPageCounts } from "@/app/[locale]/books/actions";

const store = "bb-page-tries";
const week = 7 * 24 * 3600 * 1000;

/** Looks up how long the finished books are. A book the catalogues do not know is asked about again only after a week. */
export default function AutoPages({ locale, ids }: { locale: string; ids: string[] }) {
  const list = ids.join();
  useEffect(() => {
    let tried: Record<string, number> = {};
    try { tried = JSON.parse(localStorage.getItem(store) ?? "{}"); } catch {}
    const todo = list.split(",").filter((id) => id && !(Date.now() - tried[id] < week)).slice(0, 12);
    if (!todo.length) return;
    todo.forEach((id) => (tried[id] = Date.now()));
    try { localStorage.setItem(store, JSON.stringify(tried)); } catch {}
    findPageCounts(locale, todo).catch(() => {});
  }, [locale, list]);
  return null;
}
