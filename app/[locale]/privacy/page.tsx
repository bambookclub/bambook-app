import Link from "next/link";
import { notFound } from "next/navigation";
import { account } from "@/lib/account";
import { isLocale } from "@/lib/i18n";
import { contact, privacy } from "@/lib/privacy";

export default async function Privacy({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const text = privacy[locale];
  return (
    <main>
      <p><Link href={`/${locale}`}>← BamBook Club</Link></p>
      <h1>{account[locale].privacy}</h1>
      {text.slice(0, -1).map((p) => <p key={p}>{p}</p>)}
      <p>{text.at(-1)} <a href={`mailto:${contact}`}>{contact}</a></p>
      <p className="muted"><small>2026-12-23</small></p>
    </main>
  );
}
