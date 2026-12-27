import { bulkWords, expected } from "@/lib/bulk";
import type { Locale } from "@/lib/i18n";
import Send from "./Send";

/** "24 books this year": set once, it starts over by itself every January. */
export default function Goal({ locale, goal, done, action }: { locale: Locale; goal: number; done: number; action: (form: FormData) => Promise<void> }) {
  const w = bulkWords[locale];
  const now = new Date();
  const behind = expected(goal, now) - done;
  const form = (
    <form action={action} className="goal-form">
      <input type="hidden" name="locale" value={locale} />
      <input type="number" name="goal" min={0} max={999} defaultValue={goal || 12} inputMode="numeric" aria-label={w.hint} required />
      <Send label={w.save} />
      <small className="muted">{w.hint}</small>
    </form>
  );
  if (!goal) return <details className="goal edit"><summary className="button quiet wide">{w.set}</summary>{form}</details>;
  return (
    <section className="goal">
      <p><b>{w.goal.replace("{y}", String(now.getFullYear()))}</b><span>{w.progress.replace("{n}", String(done)).replace("{of}", String(goal))}</span></p>
      <progress max={goal} value={Math.min(done, goal)} />
      <small className="muted">{done >= goal ? w.done : behind > 0 ? w.behind.replace("{n}", String(behind)) : w.onTrack}</small>
      <details className="edit"><summary className="button quiet wide">{w.change}</summary>{form}</details>
    </section>
  );
}
