"use client";

import { useEffect, useState } from "react";

/** A few windows in one place. With `remember`, the chosen one is still open after coming back. */
export default function BookTabs({ labels, start, panels, remember }: { labels: string[]; start?: number; panels: React.ReactNode[]; remember?: string }) {
  const [tab, setTab] = useState(start ?? 0);
  useEffect(() => {
    if (!remember) return;
    if (start !== undefined) return setTab(start);
    const saved = Number(sessionStorage.getItem(remember));
    if (saved > 0 && saved < panels.length) setTab(saved);
  }, [remember, start, panels.length]);
  function open(i: number) {
    setTab(i);
    if (remember) sessionStorage.setItem(remember, String(i));
  }
  return (
    <>
      <div className="switch" role="tablist">
        {labels.map((label, i) => (
          <button key={label} type="button" role="tab" aria-selected={tab === i} onClick={() => open(i)}>{label}</button>
        ))}
      </div>
      {panels.map((panel, i) => <div key={i} role="tabpanel" hidden={tab !== i}>{panel}</div>)}
    </>
  );
}
