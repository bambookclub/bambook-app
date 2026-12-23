"use client";

import { useRef, useState } from "react";

export default function CopyText({ text, label, button, copied }: { text: string; label: string; button: string; copied: string }) {
  const area = useRef<HTMLTextAreaElement>(null);
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
    } catch {
      area.current?.select();
    }
  }
  return (
    <div className="stack">
      <textarea ref={area} readOnly rows={8} value={text} aria-label={label} />
      <button type="button" className="button" onClick={copy}>{done ? copied : button}</button>
    </div>
  );
}
