"use client";

import { useEffect } from "react";
import { findCovers } from "@/app/[locale]/books/actions";

const store = "bb-cover-tries-2";
const week = 7 * 24 * 3600 * 1000;

/** Looks for missing covers by itself. A book the catalogues do not know is asked about again only after a week. */
export default function AutoCovers({ locale, ids }: { locale: string; ids: string[] }) {
  const list = ids.join();
  useEffect(() => {
    let tried: Record<string, number> = {};
    try { tried = JSON.parse(localStorage.getItem(store) ?? "{}"); } catch {}
    const todo = list.split(",").filter((id) => id && !(Date.now() - tried[id] < week)).slice(0, 12);
    if (!todo.length) return;
    todo.forEach((id) => (tried[id] = Date.now()));
    try { localStorage.setItem(store, JSON.stringify(tried)); } catch {}
    findCovers(locale, todo).catch(() => {});
  }, [locale, list]);
  return null;
}
