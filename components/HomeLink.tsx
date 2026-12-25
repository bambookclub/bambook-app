"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

const label: Record<Locale, string> = { uk: "На головну", pl: "Strona główna", en: "Home", ru: "На главную", de: "Startseite", fr: "Accueil" };

/** Next to the share icon on every page but the home page itself: an installed app has no browser "back". */
export default function HomeLink({ locale }: { locale: Locale }) {
  if (usePathname() === `/${locale}`) return null;
  return (
    <Link href={`/${locale}`} className="home-app" aria-label={label[locale]} title={label[locale]}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6" /></svg>
    </Link>
  );
}
