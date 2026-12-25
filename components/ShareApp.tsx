"use client";

import { useState } from "react";

/** The icon at the top of every page: sends a link to the app itself. */
export default function ShareApp({ label, copied }: { label: string; copied: string }) {
  const [done, setDone] = useState(false);
  async function share() {
    const url = window.location.origin;
    try {
      if (navigator.share) return await navigator.share({ title: "BamBookClub", url });
      await navigator.clipboard.writeText(url);
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch {
      // The reader closed the share sheet, or the browser refused the clipboard: nothing to do.
    }
  }
  return (
    <button type="button" className="share-app" onClick={share} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1" /></svg>
      {done && <span role="status">{copied}</span>}
    </button>
  );
}
