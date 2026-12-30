import type { Metadata } from "next";
import Back from "@/components/Back";
import { alternates } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { account } from "@/lib/account";
import { isLocale } from "@/lib/i18n";
import { leave } from "@/lib/leave";
import { contact, privacy } from "@/lib/privacy";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: `${account[locale].privacy} — BamBookClub`, alternates: alternates(locale, "/privacy") } : {};
}

export default async function Privacy({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const text = privacy[locale];
  return (
    <main>
      <p><Back href={`/${locale}`} /></p>
      <h1>{account[locale].privacy}</h1>
      {text.slice(0, -1).map((p) => <p key={p}>{p}</p>)}
      <p>{text.at(-1)} <a href={`mailto:${contact}`}>{contact}</a></p>
      <p><Link className="button quiet wide" href={`/${locale}/delete-account`}>{leave[locale].title}</Link></p>
      <p className="muted"><small>2026-12-30</small></p>
    </main>
  );
}
