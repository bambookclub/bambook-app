import { mend, spine } from "@/lib/books";

/** The real cover when a catalogue has one, lying over a plain cover with the title. */
export default function Cover({ title, author, src, notes, lazy }: { title: string; author?: string | null; src?: string | null; notes?: number; lazy?: boolean }) {
  const longest = Math.max(1, ...title.split(/[\s-]+/).map((w) => w.length));
  return (
    <span className="cover" style={{ "--spine": spine(title), "--long": longest } as React.CSSProperties}>
      <b>{title}</b>
      {author && <i>{mend(author)}</i>}
      {src && <img src={src.startsWith("/") ? src : `/cover?u=${encodeURIComponent(src)}`} alt="" decoding="async" loading={lazy ? "lazy" : undefined} />}
      {notes ? <em className="count">{notes}</em> : null}
    </span>
  );
}
