import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Offline from "@/components/Offline";
import Pull from "@/components/Pull";
import { Trail } from "@/components/Back";
import HomeLink from "@/components/HomeLink";
import ShareApp from "@/components/ShareApp";
import { social } from "@/lib/social";
import { dictionaries, isLocale, locales } from "@/lib/i18n";
import "@fontsource-variable/literata";
import "@fontsource-variable/golos-text";
import "../globals.css";

type Params = { params: Promise<{ locale: string }> };

export const generateStaticParams = () => locales.map((locale) => ({ locale }));
export const viewport: Viewport = { themeColor: "#0f1d16" };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = dictionaries[locale];
  return {
    metadataBase: new URL("https://bambookclub.bambookclub-app.workers.dev"),
    title: t.title,
    description: t.description,
    alternates: { canonical: `/${locale}`, languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])) },
    icons: { apple: "/icon-192.png" },
  };
}

export default async function Layout({ children, params }: Params & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <body><HomeLink locale={locale} /><ShareApp label={social[locale].shareApp} copied={social[locale].copied} />{children}<Offline /><Trail /><Pull /></body>
    </html>
  );
}
