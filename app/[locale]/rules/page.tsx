import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { contact } from "@/lib/privacy";
import { rulesVersion, terms } from "@/lib/terms";

export default async function Rules({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { title, items } = terms[locale];
  return (
    <main>
      <p><Link href={`/${locale}`}>← BamBookClub</Link></p>
      <h1>{title}</h1>
      <ol>{items.slice(0, -1).map((p) => <li key={p}>{p}</li>)}</ol>
      <p>{items.at(-1)} <a href={`mailto:${contact}`}>{contact}</a></p>
      <p className="muted"><small>{rulesVersion.slice(0, 10)}</small></p>
    </main>
  );
}
