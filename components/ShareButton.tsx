"use client";

import { useState } from "react";

export default function ShareButton({ path, title, label, copied }: { path: string; title: string; label: string; copied: string }) {
  const [link, setLink] = useState("");
  async function share() {
    const url = new URL(path, window.location.origin).toString();
    try {
      if (navigator.share) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }
    setLink(url);
  }
  return (
    <div className="stack">
      <button type="button" className="button" onClick={share}>{label}</button>
      {link && (
        <label role="status">{copied}
          <input readOnly value={link} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </div>
  );
}
