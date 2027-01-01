import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { pace, type Mark } from "@/lib/pace";

/** On the card of a book in hand: how far the reader is, and a plain button to the rest of what can be done with it. */
export default function Where({ locale, id, marks }: { locale: Locale; id: string; marks: Mark[] }) {
  const w = pace[locale];
  const last = marks.filter((m) => m.book_id === id).at(-1);
  return (
    <>
      {last && (
        <div className="where">
          <progress max={last.total} value={last.pos} aria-label={w.mark} />
          <small>{last.unit === "percent" ? w.stopped.replace("{n}", last.pos.toLocaleString(locale)) : w.at.replace("{n}", String(last.pos)).replace("{of}", String(last.total))}</small>
        </div>
      )}
      <p><Link className="button quiet wide" href={`/${locale}/books/${id}#mark`}>{w.mark}</Link></p>
    </>
  );
}
