import Link from "next/link";
import { notFound } from "next/navigation";
import { diary } from "@/lib/diary";
import Spoiler from "@/components/Spoiler";
import { dictionaries, isLocale, locales } from "@/lib/i18n";
import { createClient, googleEnabled } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ auth?: string }>;
};

export default async function Home({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = dictionaries[locale];
  const { auth } = await searchParams;
  const canSignIn = await googleEnabled();
  const user = canSignIn ? (await (await createClient()).auth.getUser()).data.user : null;
  return (
    <main>
      <nav>
        {locales.map((l) => (
          <Link key={l} href={`/${l}`} aria-current={l === locale ? "page" : undefined}>
            {dictionaries[l].names}
          </Link>
        ))}
      </nav>
      <h1>BamBook Club</h1>
      <p>{t.tagline}</p>
      {auth === "error" && <p role="alert">{t.authError}</p>}
      {user && <p><Link className="button" href={`/${locale}/books`}>{diary[locale].myBooks}</Link></p>}
      {canSignIn && (
        <form method="post" action={user ? "/auth/signout" : "/auth/login"}>
          <input type="hidden" name="locale" value={locale} />
          {user && <p>{t.hello}, {String(user.user_metadata?.full_name ?? user.email)}</p>}
          <button className="button">{user ? t.signOut : t.signIn}</button>
        </form>
      )}
      <ul>{t.features.map((f) => <li key={f}>{f}</li>)}</ul>
      <Spoiler label={t.spoiler}>{t.example}</Spoiler>
      <p><small>{t.soon}</small></p>
    </main>
  );
}
