import Link from "next/link";
import NavBar from "@/components/NavBar";
import Send from "@/components/Send";
import { feedbackWords } from "@/lib/feedback";
import { requireUser } from "@/lib/session";
import { sendFeedback } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ sent?: string; error?: string }> };

export default async function Feedback({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const t = feedbackWords[locale];
  const { sent, error } = await searchParams;
  const { data } = await supabase.from("feedback").select("id, body, created_at").order("created_at", { ascending: false }).limit(20);
  return (
    <main>
      <p><Link href={`/${locale}/books`}>← BamBookClub</Link></p>
      <h1>{t.title}</h1>
      <p className="muted">{t.hint}</p>
      {sent && <p role="status">{t.thanks}</p>}
      {error && <p role="alert">{t.failed}</p>}
      {/* A new key empties the box after sending. */}
      <form action={sendFeedback} className="stack" key={data?.[0]?.id ?? "first"}>
        <input type="hidden" name="locale" value={locale} />
        <textarea name="body" required maxLength={2000} rows={6} placeholder={t.placeholder} aria-label={t.title} />
        <Send label={t.send} />
      </form>
      {Boolean(data?.length) && (
        <section>
          <h2>{t.mine}</h2>
          <ul className="cards">{data!.map((m) => <li key={m.id}><p className="wish">{m.body}</p><small className="muted">{new Date(m.created_at).toLocaleDateString(locale)}</small></li>)}</ul>
        </section>
      )}
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
