"use client";

import { useState } from "react";

/** Two windows of one book: what it is about, and the reader's own notes. */
export default function BookTabs({ labels, start, about, notes }: { labels: [string, string]; start: number; about: React.ReactNode; notes: React.ReactNode }) {
  const [tab, setTab] = useState(start);
  return (
    <>
      <div className="switch" role="tablist">
        {labels.map((label, i) => (
          <button key={label} type="button" role="tab" aria-selected={tab === i} onClick={() => setTab(i)}>{label}</button>
        ))}
      </div>
      <div role="tabpanel" hidden={tab !== 0}>{about}</div>
      <div role="tabpanel" hidden={tab !== 1}>{notes}</div>
    </>
  );
}
