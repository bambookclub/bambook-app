import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { legalUrl } from "@/lib/books";
import { diary, ratings } from "@/lib/diary";
import { isLocale } from "@/lib/i18n";
import { share } from "@/lib/share";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

// Link contents are chosen by whoever built the link, so keep them short and out of search engines.
async function read({ params, searchParams }: Props) {
  const { locale } = await params;
  const q = await searchParams;
  const text = (key: string, max: number) => (typeof q[key] === "string" ? q[key].trim().slice(0, max) : "");
  const title = text("t", 150);
  if (!isLocale(locale) || !title) notFound();
  const rating = Number(text("r", 3));
  return { locale, title, author: text("a", 100), rating: ratings.includes(rating) ? rating : 0, url: legalUrl(text("u", 1000)) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, title, author } = await read(props);
  const heading = `${share[locale].heading}: ${title}`;
  return { title: heading, description: author || undefined, robots: { index: false }, openGraph: { title: heading, description: author || undefined, images: ["/og.png"] } };
}

export default async function Recommendation(props: Props) {
  const { locale, title, author, rating, url } = await read(props);
  const t = share[locale];
  return (
    <main>
      <p>{t.heading}</p>
      <h1>{title}</h1>
      {author && <p>{author}</p>}
      {rating > 0 && <p>★ {rating}</p>}
      {url && <p><a href={url} target="_blank" rel="noopener noreferrer">{diary[locale].legal} ↗</a></p>}
      <p><Link className="button" href={`/${locale}`}>{t.start}</Link></p>
    </main>
  );
}
