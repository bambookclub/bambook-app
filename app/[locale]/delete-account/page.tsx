import { notFound } from "next/navigation";
import Back from "@/components/Back";
import { isLocale } from "@/lib/i18n";
import { leave } from "@/lib/leave";
import { contact } from "@/lib/privacy";

// Open without signing in: app stores link here.
export default async function DeleteAccount({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = leave[locale];
  return (
    <main>
      <p><Back href={`/${locale}/privacy`} /></p>
      <h1>{t.title}</h1>
      <h2>{t.inApp}</h2>
      <ol>{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <h2>{t.noApp}</h2>
      <p>{t.write}</p>
      <p><a className="button quiet wide" href={`mailto:${contact}?subject=${encodeURIComponent(t.title)}`}>{contact}</a></p>
      <p>{t.goes}</p>
    </main>
  );
}
