import Back from "@/components/Back";
import NavBar from "@/components/NavBar";
import Link from "next/link";
import { spine } from "@/lib/books";
import { diary } from "@/lib/diary";
import { requireMember } from "@/lib/session";
import { social } from "@/lib/social";
import { createClub } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> };

export default async function Clubs({ params, searchParams }: Props) {
  const { user, supabase, locale } = await requireMember((await params).locale);
  const t = social[locale];
  const { data: clubs, error } = await supabase.from("clubs").select("id, name").order("created_at");
  return (
    <main>
      <p><Back href={`/${locale}/friends`} /></p>
      <h1>{t.clubs}</h1>
      {(error || (await searchParams).error) && <p role="alert">{diary[locale].error}</p>}
      {clubs?.length === 0 && <p>{t.noClubs}</p>}
      <ul className="cards">
        {clubs?.map((c) => (
          <li key={c.id} className="book" style={{ "--spine": spine(c.name) } as React.CSSProperties}>
            <Link href={`/${locale}/clubs/${c.id}`}>{c.name}</Link>
          </li>
        ))}
      </ul>
      <h2>{t.newClub}</h2>
      <form action={createClub} className="stack">
        <input type="hidden" name="locale" value={locale} />
        <input name="name" required maxLength={80} placeholder={t.clubName} aria-label={t.clubName} />
        <button className="button">{t.create}</button>
      </form>
      <NavBar locale={locale} supabase={supabase} user={user} here="friends" />
    </main>
  );
}
