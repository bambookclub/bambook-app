import type { Metadata } from "next";
import Back from "@/components/Back";
import { alternates } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { contact } from "@/lib/privacy";
import { rulesVersion, terms } from "@/lib/terms";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: `${terms[locale].title} — BamBookClub`, alternates: alternates(locale, "/rules") } : {};
}

export default async function Rules({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { title, items } = terms[locale];
  return (
    <main>
      <p><Back href={`/${locale}`} /></p>
      <h1>{title}</h1>
      <ol>{items.slice(0, -1).map((p) => <li key={p}>{p}</li>)}</ol>
      <p>{items.at(-1)} <a href={`mailto:${contact}`}>{contact}</a></p>
      <p className="muted"><small>{rulesVersion.slice(0, 10)}</small></p>
    </main>
  );
}
