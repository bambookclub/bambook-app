"use client";

import { useEffect } from "react";

/**
 * Every window that opens over the page closes on a tap beside it. Mounted once, in the layout, so a
 * new page cannot forget it. Pop-up menus also close on Escape and after choosing a link.
 */
export default function CloseMenus() {
  useEffect(() => {
    const close = (keep?: (menu: Element) => boolean) =>
      document.querySelectorAll("details.dots[open], details.badge-menu[open]").forEach((menu) => { if (!keep?.(menu)) menu.removeAttribute("open"); });
    // A dialog's own padding is part of it: only a press that starts and ends on the darkened page counts.
    const beside = (e: MouseEvent) => {
      const box = e.target;
      if (!(box instanceof HTMLDialogElement)) return false;
      const r = box.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let started = false;
    const tap = (e: PointerEvent) => { started = beside(e); close((menu) => menu.contains(e.target as Node)); };
    const shut = (e: MouseEvent) => { if (started && beside(e)) (e.target as HTMLDialogElement).close(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const chosen = (e: Event) => { if ((e.target as Element).closest?.("details.dots a")) close(); };
    document.addEventListener("pointerdown", tap);
    document.addEventListener("keydown", key);
    document.addEventListener("click", chosen);
    document.addEventListener("click", shut);
    return () => {
      document.removeEventListener("pointerdown", tap);
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", chosen);
      document.removeEventListener("click", shut);
    };
  }, []);
  return null;
}
