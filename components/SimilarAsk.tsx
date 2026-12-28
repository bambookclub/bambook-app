import { setSimilar } from "@/app/[locale]/together/actions";
import type { Locale } from "@/lib/i18n";
import { similar } from "@/lib/similar";

/** The one question. Both answers look the same: neither is pushed. */
export default function SimilarAsk({ locale, name }: { locale: Locale; name: string }) {
  const w = similar[locale];
  return (
    <form action={setSimilar} className="stack ask">
      <input type="hidden" name="locale" value={locale} />
      <p><strong>{w.ask.replace("{n}", name)}</strong></p>
      <p className="muted">{w.hint}</p>
      <div className="row">
        <button className="button quiet" name="answer" value="yes">{w.yes}</button>
        <button className="button quiet" name="answer" value="no">{w.no}</button>
      </div>
    </form>
  );
}
