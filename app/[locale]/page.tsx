import type { Metadata } from "next";
import Link from "next/link";
import { alternates } from "@/lib/seo";
import { intro } from "@/lib/intro";
import Socials from "@/components/Socials";
import { notFound } from "next/navigation";
import { account } from "@/lib/account";
import { guest } from "@/lib/guest";
import { maybe } from "@/lib/maybe";
import { possibleFriends } from "@/lib/visits";
import { terms } from "@/lib/terms";
import { listWords } from "@/lib/best";
import TopBooks from "@/components/TopBooks";
import { names, avatars } from "@/lib/people";
import { readerCode } from "@/lib/invite";
import AppGrid from "@/components/AppGrid";
import InstallApp from "@/components/InstallApp";
import { extra } from "@/lib/extra";
import LevelNews from "@/components/LevelNews";
import { timerWords } from "@/lib/timer";
import { levelNews } from "@/lib/people";
import LangSelect from "@/components/LangSelect";
import Shelf from "@/components/Shelf";
import { dictionaries, isLocale, locales } from "@/lib/i18n";
import { createClient, googleEnabled } from "@/lib/supabase/server";

// Shown under the sign-in button: what Google passes to the app (GDPR, information at collection).
const signNote = {
  uk: "Під час входу застосунок отримує від Google ваше ім'я, пошту та фото.",
  pl: "Przy logowaniu aplikacja otrzymuje od Google Twoje imię, e-mail i zdjęcie.",
  en: "When you sign in, the app receives your name, email and photo from Google.",
  ru: "При входе приложение получает из Google ваше имя, почту и фото.",
  de: "Bei der Anmeldung erhält die App von Google deinen Namen, deine E-Mail und dein Foto.",
  fr: "À la connexion, l'application reçoit de Google votre nom, votre e-mail et votre photo.",
};

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ auth?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { alternates: alternates(locale) } : {};
}

export default async function Home({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = dictionaries[locale];
  const { auth } = await searchParams;
  const canSignIn = await googleEnabled();
  const supabase = canSignIn ? await createClient() : null;
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const isGuest = user?.app_metadata?.provider === "guest";
  const news = supabase && user ? await levelNews(supabase) : [];
  const maybes = supabase && user ? (await possibleFriends(supabase)).length : 0;
  const reading = supabase && user ? (await supabase.from("books").select("id").eq("status", "reading").limit(1)).data : null;
  // A signed-in reader sees the top books; the account moves to the corner.
  const mine = Boolean(user) && !isGuest;
  const myName = mine && supabase && user ? (await names(supabase, [user.id])).get(user.id) ?? String(user.email) : "";
  const myPhoto = mine && supabase && user ? (await avatars(supabase, [user.id])).get(user.id) : undefined;
  return (
    <main className="home">
      <header>
        <p className="brand">BamBookClub</p>
        <div className="corner">
        <LangSelect current={locale} options={locales.map((code) => ({ code, name: dictionaries[code].names }))} />
      {mine && user && (
        <details className="dots me">
          <summary aria-label={listWords[locale].profile}>{myPhoto ? <img src={myPhoto} alt="" /> : myName.slice(0, 1).toUpperCase()}</summary>
          <div>
            <p><strong>{myName}</strong></p>
            <p className="muted">{user.email}</p>
            <p className="muted">ID: {readerCode(user.id)}</p>
            <Link className="button quiet" href={`/${locale}/profile`}>{listWords[locale].settings}</Link>
            <form method="post" action="/auth/signout"><input type="hidden" name="locale" value={locale} /><button className="button quiet">{t.signOut}</button></form>
          </div>
        </details>
      )}
        </div>
      </header>
      {Boolean(reading?.length) && <p className="to-timer"><Link className="button quiet wide" href={`/${locale}/timer`}>⏱ {timerWords[locale].title}</Link></p>}
      <div className="home-intro">
      <Shelf />
      <div className="hero">
      {mine ? <TopBooks locale={locale} /> : (<>
      <h1>{t.tagline}</h1>
      {auth === "error" && <p role="alert">{t.authError}</p>}
      {canSignIn && (
        <form className="account" method="post" action={user && !isGuest ? "/auth/signout" : "/auth/login"}>
          <input type="hidden" name="locale" value={locale} />
          {user && !isGuest && <p>{t.hello}, {String(user.user_metadata?.full_name ?? user.email)}</p>}
          {user?.email && !isGuest && <p className="muted">{user.email}</p>}
          {isGuest && <p className="muted">{guest[locale].banner}</p>}
          <button className={user && !isGuest ? "button quiet" : "button"}>{isGuest ? guest[locale].save : user ? t.signOut : t.signIn}</button>
          {!user && <p className="muted signnote">{signNote[locale]} <Link href={`/${locale}/privacy`}>{account[locale].privacy}</Link></p>}
        </form>
      )}
      </>)}
      </div>
      </div>
      <div className="home-menu">
      {maybes > 0 && <p><Link className="button wide" href={`/${locale}/friends`}>👋 {maybe[locale].news} · {maybes}</Link></p>}
      <LevelNews locale={locale} news={news} />
      <AppGrid locale={locale} signedIn={Boolean(user)} canSignIn={canSignIn} />
      <InstallApp label={extra[locale].install} iphone={extra[locale].iphone} />
      <Socials />
      </div>
      <footer className="legal"><Link href={`/${locale}/about`}>{intro[locale].name}</Link><Link href={`/${locale}/rules`}>{terms[locale].title}</Link><Link href={`/${locale}/privacy`}>{account[locale].privacy}</Link></footer>
    </main>
  );
}
