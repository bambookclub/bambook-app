import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Back from "@/components/Back";
import { dictionaries, isLocale } from "@/lib/i18n";
import { intro } from "@/lib/intro";
import { alternates, site } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${intro[locale].title} — BamBookClub`, description: dictionaries[locale].description, alternates: alternates(locale, "/about") };
}

export default async function About({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const w = intro[locale];
  // The same facts in the form search engines and assistants read.
  const facts = {
    "@context": "https://schema.org", "@type": "WebApplication", name: "BamBookClub", url: `${site}/${locale}`,
    description: w.text, inLanguage: locale, applicationCategory: "LifestyleApplication", operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  };
  return (
    <main>
      <p><Back href={`/${locale}`} /></p>
      <h1>{w.title}</h1>
      <p>{w.text}</p>
      <p>{w.open[0]}<Link href={`/${locale}`}>bambookclub.com</Link>{w.open[1]}</p>
      {w.faq.map(([q, a]) => <section key={q}><h2>{q}</h2><p>{a}</p></section>)}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(facts).replace(/</g, "\\u003c") }} />
    </main>
  );
}
