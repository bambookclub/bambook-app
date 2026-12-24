"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

/** Search while typing: after a short pause the page reloads its results for the typed words. */
export default function LiveSearch({ path, q, label, button }: { path: string; q: string; label: string; button: string }) {
  const router = useRouter();
  const [text, setText] = useState(q);
  const [pending, start] = useTransition();
  const sent = useRef(q);

  // The barcode scanner changes the address from outside.
  useEffect(() => {
    if (q !== sent.current) { sent.current = q; setText(q); }
  }, [q]);

  useEffect(() => {
    const next = text.trim();
    if (next === sent.current || next.length < 3) return;
    const timer = setTimeout(() => {
      sent.current = next;
      start(() => router.replace(`${path}?q=${encodeURIComponent(next)}`, { scroll: false }));
    }, 500);
    return () => clearTimeout(timer);
  }, [text, path, router]);

  return (
    <form className="search" action={path} aria-busy={pending}>
      <input name="q" type="search" required maxLength={200} autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} placeholder={label} aria-label={label} />
      <button className="button">{button}</button>
    </form>
  );
}
