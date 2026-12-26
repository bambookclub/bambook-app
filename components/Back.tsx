"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

const KEY = "bb_trail";
const label: Record<string, string> = { uk: "Назад", pl: "Wstecz", en: "Back", ru: "Назад", de: "Zurück", fr: "Retour" };

const read = (): string[] => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
};
const page = (url: string) => url.split("?")[0];
// Set by a tap on an ordinary link: that always goes forward, even to the page just left.
let followed = false;

function Watch() {
  const path = usePathname();
  const query = useSearchParams().toString();
  useEffect(() => {
    const tap = (e: MouseEvent) => {
      const link = (e.target as Element).closest("a[href]");
      if (link) followed = !link.matches(".back, .close");
    };
    const history = () => { followed = false; };
    addEventListener("click", tap, true);
    addEventListener("popstate", history);
    return () => {
      removeEventListener("click", tap, true);
      removeEventListener("popstate", history);
    };
  }, []);
  useEffect(() => {
    // A book search left unfinished is not kept: coming back finds an empty field.
    const here = query && !path.endsWith("/books/add") ? `${path}?${query}` : path;
    let trail = read();
    // The same page again (a saved form, another sorting) replaces itself. Going back, or a form that
    // returns to the page before, shortens the trail.
    if (trail.length && page(trail[trail.length - 1]) === path) trail[trail.length - 1] = here;
    else if (!followed && trail.length > 1 && page(trail[trail.length - 2]) === path) trail = [...trail.slice(0, -2), here];
    else trail.push(here);
    followed = false;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(trail.slice(-30)));
    } catch {
      // Without storage the back links lead to their usual page.
    }
  }, [path, query]);
  return null;
}

/** Remembers which pages were visited, for the back links. */
export const Trail = () => <Suspense><Watch /></Suspense>;

/** Returns to the page the reader came from; `href` is used when the app was opened right here. */
export default function Back({ href, close }: { href: string; close?: string }) {
  const router = useRouter();
  const locale = usePathname().split("/")[1];
  return (
    <Link
      href={href}
      className={close ? "close" : "back"}
      aria-label={close}
      onClick={(e) => {
        const before = read().at(-2);
        if (!before || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        router.push(before);
      }}
    >
      {close ? "✕" : `← ${label[locale] ?? label.en}`}
    </Link>
  );
}
