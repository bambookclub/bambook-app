import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Offline from "@/components/Offline";
import Once from "@/components/Once";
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
    metadataBase: new URL("https://bambookclub.com"),
    title: t.title,
    description: t.description,
    openGraph: { type: "website", siteName: "BamBookClub", title: t.title, description: t.description, images: [{ url: "/og.png", width: 1200, height: 630 }] },
    alternates: { canonical: `/${locale}`, languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])) },
    icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  };
}

export default async function Layout({ children, params }: Params & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <body><div role="region" aria-label="BamBookClub"><HomeLink locale={locale} /><ShareApp label={social[locale].shareApp} copied={social[locale].copied} /></div>{children}<Offline /><Trail /><Pull /><Once /></body>
    </html>
  );
}
