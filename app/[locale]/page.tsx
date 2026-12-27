import Link from "next/link";
import { telegram, telegramLabel } from "@/lib/telegram";
import { notFound } from "next/navigation";
import { account } from "@/lib/account";
import { guest } from "@/lib/guest";
import { maybe } from "@/lib/maybe";
import { possibleFriends } from "@/lib/visits";
import { terms } from "@/lib/terms";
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
  return (
    <main className="home">
      <header>
        <p className="brand">BamBookClub</p>
        <LangSelect current={locale} options={locales.map((code) => ({ code, name: dictionaries[code].names }))} />
      </header>
      {Boolean(reading?.length) && <p className="to-timer"><Link className="button quiet wide" href={`/${locale}/timer`}>⏱ {timerWords[locale].title}</Link></p>}
      <div className="home-intro">
      <Shelf />
      <div className="hero">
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
      {canSignIn && !user && (
        <form className="account" method="post" action="/auth/guest">
          <input type="hidden" name="locale" value={locale} />
          <button className="button quiet">{guest[locale].enter}</button>
          <p className="muted signnote">{guest[locale].note}</p>
        </form>
      )}
      </div>
      </div>
      <div className="home-menu">
      {maybes > 0 && <p><Link className="button wide" href={`/${locale}/friends`}>👋 {maybe[locale].news} · {maybes}</Link></p>}
      <LevelNews locale={locale} news={news} />
      <AppGrid locale={locale} signedIn={Boolean(user)} canSignIn={canSignIn} />
      <InstallApp label={extra[locale].install} iphone={extra[locale].iphone} />
      <p><a className="button quiet wide" href={telegram} target="_blank" rel="noopener noreferrer">{telegramLabel[locale]}</a></p>
      </div>
      <footer className="legal"><Link href={`/${locale}/rules`}>{terms[locale].title}</Link><Link href={`/${locale}/privacy`}>{account[locale].privacy}</Link></footer>
    </main>
  );
}
