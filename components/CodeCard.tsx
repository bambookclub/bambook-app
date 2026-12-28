"use client";

import { useState } from "react";

/** The reader's own code, to send to a friend. */
export default function CodeCard({ label, code, text, send, copied }: { label: string; code: string; text: string; send: string; copied: string }) {
  const [done, setDone] = useState(false);
  async function share() {
    try {
      if (navigator.share) return await navigator.share({ text });
      await navigator.clipboard.writeText(text);
      setDone(true);
    } catch {
      // The share menu was closed, or copying was refused: the code stays on the screen.
    }
  }
  return (
    <div className="stack code">
      <p>{label}: <strong>{code}</strong></p>
      <button type="button" className="button quiet wide" onClick={share}>{done ? copied : send}</button>
    </div>
  );
}
