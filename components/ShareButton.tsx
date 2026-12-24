"use client";

import { useState } from "react";

export default function ShareButton({ path, title, label, copied, text }: { path: string; title: string; label: string; copied: string; text?: string }) {
  const [link, setLink] = useState("");
  async function share() {
    // Sent without the language, so the link opens in the receiver's own.
    const url = new URL(path.replace(/^\/(uk|pl|en|ru|de|fr)(?=\/)/, ""), window.location.origin).toString();
    try {
      if (navigator.share) return await navigator.share({ title, url, text: text || undefined });
      await navigator.clipboard.writeText(text ? `${text}\n${url}` : url);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }
    setLink(text ? `${text} ${url}` : url);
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
