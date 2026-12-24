import type { Locale } from "./i18n";
import { plain } from "./same";

// Book catalogues only find whole words. Wikipedia and Wiktionary can finish a half-typed one.
const latin: Record<Locale, string> = { uk: "en", ru: "en", en: "en", pl: "pl", de: "de", fr: "fr" };

export async function complete(q: string, locale: Locale): Promise<string[]> {
  const cyrillic = /\p{Script=Cyrillic}/u.test(q);
  const languages = !cyrillic ? [latin[locale]] : locale === "uk" || /[іїєґ]/i.test(q) ? ["uk", "ru"] : ["ru", "uk"];
  const answers = await Promise.allSettled(
    languages.flatMap((lang) => ["wikipedia", "wiktionary"].map(async (site) => {
      const res = await fetch(`https://${lang}.${site}.org/w/api.php?action=opensearch&namespace=0&limit=8&format=json&search=${encodeURIComponent(q)}`, {
        headers: { "User-Agent": "BamBookClub (bambookclub.app@gmail.com)" },
        signal: AbortSignal.timeout(3000),
        next: { revalidate: 86400 },
      });
      return res.ok ? ((await res.json())[1] as string[]) : [];
    })),
  );
  const typed = plain(q);
  const seen = new Set([typed]);
  const words: string[] = [];
  // One from each list in turn, so no single site fills all the places.
  const lists = answers.map((a) => (a.status === "fulfilled" ? a.value : []));
  for (let i = 0; i < 8; i++) {
    for (const list of lists) {
      const title = list[i]?.replace(/\s*\(.*\)$/, "");
      const key = title ? plain(title) : "";
      if (title && key.startsWith(typed) && !seen.has(key)) { seen.add(key); words.push(title); }
    }
  }
  return words.slice(0, 6);
}
