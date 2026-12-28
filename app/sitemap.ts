import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { alternates, publicPaths } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.flatMap((path) => locales.map((locale) => {
    const { canonical, languages } = alternates(locale, path);
    return { url: canonical, alternates: { languages } };
  }));
}
