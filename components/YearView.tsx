import Grove from "@/components/Grove";
import Reader from "@/components/Reader";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { levelFor, medalHint, nextAt, reading, threeYears } from "@/lib/reading";

export type Ranked = { id: string; name: string; photo?: string; books: number; me: boolean; href?: string };

type Props = { locale: Locale; name: string; photo?: string; months: number[]; total: number; level: number; ranking: Ranked[]; edit?: (reader: ReactNode) => ReactNode; only?: "head" | "year" };

export default function YearView({ locale, name, photo, months, total, level, ranking, edit = (reader) => reader, only }: Props) {
  const t = reading[locale];
  const next = nextAt.findIndex((n) => total < n);
  const hint = next >= 0 && level < 5 ? t.toNext.replace("{n}", String(nextAt[next] - total)).replace("{level}", t.levels[next]) : "";
  return (
    <>
      {only !== "year" && <div className="who">
        {edit(<Reader big name={name} photo={photo} level={level} label={t.levels[level]} />)}
        <div>
          <strong>{level >= 0 ? t.levels[level] : name}</strong>
          <span>{t.books.replace("{n}", String(total))}</span>
          <span>{level < 0 ? t.first : hint}</span>
        </div>
      </div>}
      {only !== "head" && <>
      <h2>{t.year}</h2>
      {/* All six medals: the ones earned in colour, the rest still pale. */}
      <ol className="medals">
        {t.levels.map((title, i) => (
          <li key={title} className={i <= level ? "got" : undefined} aria-current={i === level ? "true" : undefined}>
            <img src={`/art/p${i}.png`} alt="" width={185} height={220} />
            <b>{i < 5 ? `${nextAt[i]}+` : threeYears[locale]}</b>
            <span>{title}</span>
          </li>
        ))}
      </ol>
      <p className="muted"><small>{medalHint[locale]}</small></p>
      <Grove months={months} locale={locale} label={t.year} unit={t.unit} />
      {ranking.length > 1 && (
        <section>
          <h2>{t.rating}</h2>
          <ol className="ranking">
            {ranking.map((r, i) => {
              const who = r.me ? t.you : r.name;
              return (
                <li key={r.id} className={r.me ? "me" : undefined}>
                  <b>{i + 1}</b>
                  <Reader name={r.name} photo={r.photo} level={r.me ? level : levelFor(r.books)} />
                  {r.href ? <Link href={r.href}>{who}</Link> : <span>{who}</span>}
                  <em>{r.books}</em>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      </>}
    </>
  );
}
