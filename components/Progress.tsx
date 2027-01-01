"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { block } from "@/lib/block";
import type { Locale } from "@/lib/i18n";
import { daysLeft, hundredths, pace, steps, type Mark } from "@/lib/pace";

/** On the page of a book being read: how far, and a box for where the reader stopped now. */
export default function Progress({ locale, id, marks, action }: { locale: string; id: string; marks: Mark[]; action: (form: FormData) => void }) {
  const w = pace[locale];
  const last = marks.at(-1);
  const [unit, setUnit] = useState(last?.unit ?? "page");
  // The date on the reader's own clock: the server's may still be on yesterday.
  const [day, setDay] = useState("");
  // Another day can be chosen: yesterday's pages keep the run of days.
  const [when, setWhen] = useState("");
  useEffect(() => {
    const d = new Date();
    setDay([d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-"));
  }, []);
  const percent = last?.unit === "percent";
  const now = hundredths(steps(marks).filter((m) => m.day === day).reduce((sum, m) => sum + m.read, 0));
  const show = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2, useGrouping: false });
  const left = daysLeft(marks);
  return (
    <section className="reading" id="mark">
      {last && (
        <>
          <progress max={last.total} value={last.pos} aria-label={w.mark} />
          <p>{percent ? w.stopped.replace("{n}", show(last.pos)) : w.at.replace("{n}", String(last.pos)).replace("{of}", String(last.total))}</p>
          {now > 0 && <p><b>{w.today}: {percent ? `+${show(now)}%` : w.plus.replace("{n}", String(now))}</b></p>}
          {left > 0 && <p className="muted">{w.left.replace("{n}", String(left))}</p>}
          {marks.length === 1 && !last.fresh && <p className="muted">{w.first}</p>}
        </>
      )}
      <form action={action} className="stack" key={`${last?.day}-${last?.pos}-${last?.unit}`}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="day" value={when || day} />
        <div className="units">
          <label><input type="radio" name="unit" value="page" checked={unit === "page"} onChange={() => setUnit("page")} />{w.pages}</label>
          <label><input type="radio" name="unit" value="percent" checked={unit === "percent"} onChange={() => setUnit("percent")} />{w.percent}</label>
        </div>
        <label>{w.where}{unit === "percent"
          // A text box: a number box refuses the comma on many phones.
          ? <input key={unit} name="pos" type="text" inputMode="decimal" pattern="(100([.,]0{1,2})?|[0-9]{1,2}([.,][0-9]{1,2})?)" maxLength={6} required defaultValue={last?.unit === unit ? show(last.pos) : undefined} />
          : <input key={unit} name="pos" type="number" inputMode="numeric" min={0} max={10000} required defaultValue={last?.unit === unit ? last.pos : undefined} />}</label>
        {unit === "page" && <label>{w.total}<input name="total" type="number" inputMode="numeric" min={1} max={10000} required defaultValue={last?.unit === "page" ? last.total : undefined} /></label>}
        {(!last || (marks.length === 1 && (!day || last.day >= day))) && (
          <label className="begun"><input type="checkbox" name="fresh" defaultChecked={Boolean(last?.fresh)} />{w.begun}</label>
        )}
        <label>{block[locale as Locale].day}<input type="date" value={when || day} max={day || undefined} onChange={(e) => setWhen(e.target.value)} /></label>
        <button className="button">{w.save}</button>
      </form>
      <p><Link className="button quiet wide" href={`/${locale}/reading`}>{w.open}</Link></p>
    </section>
  );
}
