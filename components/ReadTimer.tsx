"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { timerWords } from "@/lib/timer";

type Run = { since: number | null; before: number };
type Save = (locale: string, id: string, minutes: number) => Promise<boolean>;

// A timer left running overnight must not count the night.
const most = 240;

const length = (run: Run, now: number) => run.before + (run.since ? Math.max(0, now - run.since) : 0);
const clock = (ms: number) => {
  const s = Math.floor(Math.min(ms, most * 60000) / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
};

/** Start, pause and stop. The start is kept on this phone, so leaving the page does not stop the clock. */
export default function ReadTimer({ locale, id, save }: { locale: Locale; id: string; save: Save }) {
  const w = timerWords[locale];
  const key = `bb-timer-${id}`;
  const [run, setRun] = useState<Run | null>(null);
  const [now, setNow] = useState(0);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    try {
      const kept = JSON.parse(localStorage.getItem(key) ?? "null") as Run | null;
      if (kept && Number.isFinite(kept.before)) { setNow(Date.now()); setRun(kept); }
    } catch {}
  }, [key]);
  useEffect(() => {
    if (!run?.since) return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [run?.since]);
  function keep(next: Run | null) {
    setNow(Date.now());
    setRun(next);
    try {
      if (next) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
    } catch {}
  }
  async function stop(current: Run) {
    const ms = length(current, Date.now());
    const minutes = Math.min(most, Math.round(ms / 60000));
    if (!minutes) return keep(null);
    const held = { since: null, before: ms };
    keep(held);
    setBusy(true);
    setFailed(false);
    const ok = await save(locale, id, minutes).catch(() => false);
    setBusy(false);
    if (ok) keep(null);
    else setFailed(true);
  }
  if (!run) return <button type="button" className="button quiet wide" onClick={() => keep({ since: Date.now(), before: 0 })}>{w.start}</button>;
  return (
    <div className="timer">
      <p className="clock" role="timer">{clock(length(run, now))}</p>
      <div>
        <button type="button" className="button quiet" disabled={busy} onClick={() => keep(run.since ? { since: null, before: length(run, Date.now()) } : { since: Date.now(), before: run.before })}>{run.since ? w.pause : w.resume}</button>
        <button type="button" className="button quiet" disabled={busy} onClick={() => stop(run)}>{w.stop}</button>
      </div>
      {failed && <p role="alert">{w.failed}</p>}
    </div>
  );
}
