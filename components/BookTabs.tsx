"use client";

import { useEffect, useState } from "react";

const allTime: Record<string, string> = { uk: "За весь час", pl: "Od początku", en: "All time", ru: "За всё время", de: "Gesamt", fr: "Depuis le début" };

/** A tab whose count can be narrowed: tapping it again drops down the months and years. "dates" are "2027-01", one per book. */
export type Periods = { tab: number; locale: string; name: string; dates: string[] };

/** A few windows in one place. With `remember`, the chosen one is still open after coming back. */
export default function BookTabs({ labels, start, panels, remember, periods }: { labels: string[]; start?: number; panels: React.ReactNode[]; remember?: string; periods?: Periods }) {
  const [tab, setTab] = useState(start ?? 0);
  useEffect(() => {
    if (!remember) return;
    if (start !== undefined) return setTab(start);
    const saved = Number(sessionStorage.getItem(remember));
    if (saved > 0 && saved < panels.length) setTab(saved);
  }, [remember, start, panels.length]);
  const [period, setPeriod] = useState("");
  // The reader's own calendar, so it is known only on the phone.
  const [now, setNow] = useState("");
  useEffect(() => { const d = new Date(); setNow(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }, []);
  const count = (p: string) => periods?.dates.filter((d) => d.startsWith(p)).length ?? 0;
  const month = (style: "long" | "short") => new Intl.DateTimeFormat(periods?.locale, { month: style, year: "numeric", timeZone: "UTC" }).format(new Date(`${now}-01T00:00:00Z`));
  const years = [...new Set([now.slice(0, 4), ...(periods?.dates.map((d) => d.slice(0, 4)) ?? [])].filter(Boolean))].sort().reverse();
  function pick(value: string) {
    setPeriod(value);
    window.dispatchEvent(new CustomEvent("bb-period", { detail: value }));
  }
  function open(i: number) {
    setTab(i);
    if (remember) sessionStorage.setItem(remember, String(i));
  }
  return (
    <>
      <div className="switch" role="tablist">
        {labels.map((label, i) => {
          const drops = periods?.tab === i && periods.dates.length > 0 && now;
          if (!drops) return <button key={label} type="button" role="tab" aria-selected={tab === i} onClick={() => open(i)}>{label}</button>;
          const shown = period ? `${period.length === 4 ? period : month("short")} · ${count(period)}` : label;
          return (
            // The phone's own list lies over the chosen tab: a tap drops it down, a tap beside closes it.
            <span key={label} className="drops">
              <button type="button" role="tab" aria-selected={tab === i} onClick={() => open(i)}>{shown} ▾</button>
              {tab === i && (
                <select aria-label={periods.name} value={period} onChange={(e) => pick(e.target.value)}>
                  <option value="">{allTime[periods.locale] ?? allTime.en} · {periods.dates.length}</option>
                  <option value={now}>{month("long")} · {count(now)}</option>
                  {years.map((y) => <option key={y} value={y}>{y} · {count(y)}</option>)}
                </select>
              )}
            </span>
          );
        })}
      </div>
      {panels.map((panel, i) => <div key={i} role="tabpanel" hidden={tab !== i}>{panel}</div>)}
    </>
  );
}
