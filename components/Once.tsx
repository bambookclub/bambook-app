"use client";
import { useEffect } from "react";

/** A double tap sends a form once: the same form with the same content is ignored for a few seconds. */
export default function Once() {
  useEffect(() => {
    const sent = new WeakMap<HTMLFormElement, { what: string; at: number }>();
    const guard = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      const data = [...new FormData(form)].map(([k, v]) => [k, typeof v === "string" ? v : `${v.name}:${v.size}`]);
      const button = e.submitter as HTMLButtonElement | null;
      const what = JSON.stringify([data, button?.name, button?.value]);
      const last = sent.get(form);
      if (last?.what === what && Date.now() - last.at < 3000) {
        e.preventDefault();
        e.stopImmediatePropagation();
      } else sent.set(form, { what, at: Date.now() });
    };
    // on window, so it runs before the app's own handler
    window.addEventListener("submit", guard, true);
    return () => window.removeEventListener("submit", guard, true);
  }, []);
  return null;
}
