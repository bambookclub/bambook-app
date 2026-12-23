import Link from "next/link";
import { notFound } from "next/navigation";
import { account } from "@/lib/account";
import { diary } from "@/lib/diary";
import Shelf from "@/components/Shelf";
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
      <header>
        <p className="brand">BamBook Club</p>
        <nav>
          {locales.map((l) => (
            <Link key={l} href={`/${l}`} aria-current={l === locale ? "page" : undefined}>
              {dictionaries[l].names}
            </Link>
          ))}
        </nav>
      </header>
      <Shelf />
      <h1>{t.tagline}</h1>
      <p className="muted">{t.description}</p>
      {auth === "error" && <p role="alert">{t.authError}</p>}
      {canSignIn && (
        <form className="account" method="post" action={user ? "/auth/signout" : "/auth/login"}>
          <input type="hidden" name="locale" value={locale} />
          {user && <p>{t.hello}, {String(user.user_metadata?.full_name ?? user.email)}</p>}
          {user && <Link className="button" href={`/${locale}/books`}>{diary[locale].myBooks}</Link>}
          <button className={user ? "button quiet" : "button"}>{user ? t.signOut : t.signIn}</button>
        </form>
      )}
      <ul className="features">{t.features.map((f) => <li key={f}>{f}</li>)}</ul>
      <Spoiler label={t.spoiler}>{t.example}</Spoiler>
      <p className="muted"><small>{t.soon} <Link href={`/${locale}/privacy`}>{account[locale].privacy}</Link></small></p>
    </main>
  );
}
