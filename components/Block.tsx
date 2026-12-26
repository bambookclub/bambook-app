import { blockReader } from "@/app/[locale]/block/actions";
import { block } from "@/lib/block";
import type { Locale } from "@/lib/i18n";
import { contact } from "@/lib/privacy";

/** Report to the owner of the app, or stop seeing this reader. */
export default function Block({ locale, other, about }: { locale: Locale; other: string; about: string }) {
  const w = block[locale];
  return (
    <details className="block">
      <summary>{w.report} · {w.block}</summary>
      <p><a href={`mailto:${contact}?subject=${encodeURIComponent(about)}`}>{w.report}</a></p>
      <form action={blockReader} className="stack">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="other" value={other} />
        <p className="muted">{w.hint}</p>
        <button className="button quiet">{w.block}</button>
      </form>
    </details>
  );
}
