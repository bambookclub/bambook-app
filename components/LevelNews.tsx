import Link from "next/link";
import Reader from "@/components/Reader";
import type { Locale } from "@/lib/i18n";
import { levelFor, reading } from "@/lib/reading";

export type News = { id: string; name: string; photo?: string; books: number };

/** Friends who reached a new panda in the last two weeks. */
export default function LevelNews({ locale, news }: { locale: Locale; news: News[] }) {
  if (!news.length) return null;
  const t = reading[locale];
  return (
    <ul className="news">
      {news.map((n) => {
        const level = levelFor(n.books);
        return (
          <li key={n.id}>
            <Link href={`/${locale}/friends/${n.id}`}>
              <Reader name={n.name} photo={n.photo} level={level} />
              <span>{t.levelUp.replace("{name}", n.name).replace("{level}", t.levels[level])}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
