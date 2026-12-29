"use client";

import { useEffect } from "react";

/** The small pop-up menus close on a tap elsewhere, on Escape and after choosing a link. */
export default function CloseMenus() {
  useEffect(() => {
    const close = (keep?: (menu: Element) => boolean) =>
      document.querySelectorAll("details.dots[open], details.badge-menu[open]").forEach((menu) => { if (!keep?.(menu)) menu.removeAttribute("open"); });
    const tap = (e: Event) => close((menu) => menu.contains(e.target as Node));
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const chosen = (e: Event) => { if ((e.target as Element).closest?.("details.dots a")) close(); };
    document.addEventListener("pointerdown", tap);
    document.addEventListener("keydown", key);
    document.addEventListener("click", chosen);
    return () => {
      document.removeEventListener("pointerdown", tap);
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", chosen);
    };
  }, []);
  return null;
}
