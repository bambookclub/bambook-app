"use client";

import { useEffect, useRef, useState } from "react";

/** A long description shows its first lines; "more" opens the rest. */
export default function More({ text, more, less }: { text: string; more: string; less: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Measured by an observer: the text may sit in a tab that is still hidden.
    const watch = new ResizeObserver(() => { if (el.clientHeight) setCut((was) => was || el.scrollHeight > el.clientHeight + 2); });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <>
      <p ref={ref} className={open ? "about" : "about clamp"}>{text}</p>
      {cut && <button type="button" className="linkish" onClick={() => setOpen(!open)}>{open ? less : more}</button>}
    </>
  );
}
