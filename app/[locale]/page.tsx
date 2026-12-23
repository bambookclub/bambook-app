import Link from "next/link";
import { notFound } from "next/navigation";
import Spoiler from "@/components/Spoiler";
import { dictionaries, isLocale, locales } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = dictionaries[locale];
  return (
    <main>
      <nav>
        {locales.map((l) => (
          <Link key={l} href={`/${l}`} aria-current={l === locale ? "page" : undefined}>
            {dictionaries[l].names}
          </Link>
        ))}
      </nav>
      <h1>BamBook Club</h1>
      <p>{t.tagline}</p>
      <ul>{t.features.map((f) => <li key={f}>{f}</li>)}</ul>
      <Spoiler label={t.spoiler}>{t.example}</Spoiler>
      <p><small>{t.soon}</small></p>
    </main>
  );
}
