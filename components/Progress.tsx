"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { daysLeft, pace, steps, type Mark } from "@/lib/pace";

/** On the page of a book being read: how far, and a box for where the reader stopped now. */
export default function Progress({ locale, id, marks, action }: { locale: string; id: string; marks: Mark[]; action: (form: FormData) => void }) {
  const w = pace[locale];
  const last = marks.at(-1);
  const [unit, setUnit] = useState(last?.unit ?? "page");
  // The date on the reader's own clock: the server's may still be on yesterday.
  const [day, setDay] = useState("");
  useEffect(() => {
    const d = new Date();
    setDay([d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-"));
  }, []);
  const percent = last?.unit === "percent";
  const now = steps(marks).filter((m) => m.day === day).reduce((sum, m) => sum + m.read, 0);
  const left = daysLeft(marks);
  return (
    <section className="reading">
      {last && (
        <>
          <progress max={last.total} value={last.pos} aria-label={w.mark} />
          <p>{percent ? w.stopped.replace("{n}", String(last.pos)) : w.at.replace("{n}", String(last.pos)).replace("{of}", String(last.total))}</p>
          {now > 0 && <p><b>{w.today}: {percent ? `+${now}%` : w.plus.replace("{n}", String(now))}</b></p>}
          {left > 0 && <p className="muted">{w.left.replace("{n}", String(left))}</p>}
          {marks.length === 1 && !last.fresh && <p className="muted">{w.first}</p>}
        </>
      )}
      <form action={action} className="stack" key={`${last?.day}-${last?.pos}-${last?.unit}`}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="day" value={day} />
        <div className="units">
          <label><input type="radio" name="unit" value="page" checked={unit === "page"} onChange={() => setUnit("page")} />{w.pages}</label>
          <label><input type="radio" name="unit" value="percent" checked={unit === "percent"} onChange={() => setUnit("percent")} />{w.percent}</label>
        </div>
        <label>{w.where}<input key={unit} name="pos" type="number" inputMode="numeric" min={0} max={unit === "percent" ? 100 : 10000} required defaultValue={last?.unit === unit ? last.pos : undefined} /></label>
        {unit === "page" && <label>{w.total}<input name="total" type="number" inputMode="numeric" min={1} max={10000} required defaultValue={last?.unit === "page" ? last.total : undefined} /></label>}
        {(!last || (marks.length === 1 && (!day || last.day >= day))) && (
          <label className="begun"><input type="checkbox" name="fresh" defaultChecked={Boolean(last?.fresh)} />{w.begun}</label>
        )}
        <button className="button">{w.save}</button>
      </form>
      <p className="center"><Link href={`/${locale}/reading`}>{w.open} →</Link></p>
    </section>
  );
}
