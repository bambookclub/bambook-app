"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

/** Search while typing: after a short pause the page reloads its results for the typed words. */
export default function LiveSearch({ path, q, label, button, code = "", to = "" }: { path: string; q: string; label: string; button: string; code?: string; to?: string }) {
  const router = useRouter();
  const [text, setText] = useState(q);
  const [pending, start] = useTransition();
  const sent = useRef(q);

  // The barcode scanner changes the address from outside.
  useEffect(() => {
    if (q !== sent.current) { sent.current = q; setText(q); }
  }, [q]);

  // "+" tapped while already here starts afresh, even when too little was typed to change the address.
  useEffect(() => {
    const again = (e: MouseEvent) => {
      if (!(e.target as Element).closest("a.plus")) return;
      sent.current = "";
      setText("");
    };
    addEventListener("click", again);
    return () => removeEventListener("click", again);
  }, []);

  useEffect(() => {
    const next = text.trim();
    // Wiped clean: the old results go too.
    const wiped = !next && sent.current !== "";
    if (next === sent.current || (next.length < 3 && !wiped)) return;
    const timer = setTimeout(() => {
      sent.current = next;
      start(() => router.replace(wiped ? `${path}${to && `?to=${to}`}` : `${path}?q=${encodeURIComponent(next)}${code && `&code=${code}`}${to && `&to=${to}`}`, { scroll: false }));
    }, 500);
    return () => clearTimeout(timer);
  }, [text, path, router, code, to]);

  return (
    <form className="search" action={path} aria-busy={pending}>
      <input name="q" type="search" required maxLength={200} autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} placeholder={label} aria-label={label} />
      {code && <input type="hidden" name="code" value={code} />}
      {to && <input type="hidden" name="to" value={to} />}
      <button className="button">{button}</button>
    </form>
  );
}
