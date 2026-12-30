import Link from "next/link";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import CloseMenus from "./CloseMenus";
import ShareButton from "./ShareButton";
import { feedbackWords } from "@/lib/feedback";
import type { Locale } from "@/lib/i18n";
import { swapNews } from "@/lib/offers";
import { about } from "@/lib/profile";
import { shelf } from "@/lib/shelf";
import { social } from "@/lib/social";
import { account } from "@/lib/account";
import { terms } from "@/lib/terms";
import { inviteText } from "@/lib/invite";
import { noticeWords } from "@/lib/notices";
import { possibleFriends } from "@/lib/visits";
import { swap } from "@/lib/swap";
import Socials from "./Socials";

const profileTab: Record<Locale, string> = { uk: "Профіль", pl: "Profil", en: "Profile", ru: "Профиль", de: "Profil", fr: "Profil" };

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

type Props = { locale: Locale; supabase: SupabaseClient; user: User; here?: "books" | "swap" | "friends" | "profile"; news?: number };

/** The bottom menu of every signed-in page. Pages that already know what is new in "Swap" pass it in. */
export default async function NavBar({ locale, supabase, user, here, news: known }: Props) {
  // Together, not one after another: each is a trip to the database, and every page has this menu.
  const [news, maybes, advised] = await Promise.all([
    known ?? swapNews(supabase, user.id, about(user.user_metadata)?.country).then((n) => n.count),
    possibleFriends(supabase).then((list) => list.length),
    supabase.from("recommendations").select("id", { count: "exact", head: true }).eq("to_id", user.id).then((r) => r.count ?? 0),
  ]);
  const w = shelf[locale];
  const s = social[locale];
  return (
    <nav className="tabs">
      <Link href={`/${locale}/books`} aria-current={here === "books" ? "page" : undefined}><Icon d="M5 4v16M10 4v16M14 5l5 14M3 21h18" />{w.nav[0]}</Link>
      <Link href={`/${locale}/swap`} aria-current={here === "swap" ? "page" : undefined}><Icon d="M4 8h14l-4-4M20 16H6l4 4" />{swap[locale].title}{news > 0 && <b className="badge">{news}</b>}</Link>
      <Link href={`/${locale}/books/add`} className="plus" aria-label={w.addBook}><Icon d="M12 5v14M5 12h14" /></Link>
      <Link href={`/${locale}/friends`} aria-current={here === "friends" ? "page" : undefined}><Icon d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 7M18 15c2.5.7 4 2.7 4 6" />{w.nav[2]}{maybes + advised > 0 && <b className="badge">{maybes + advised}</b>}</Link>
      <Link href={`/${locale}/profile`} aria-current={here === "profile" ? "page" : undefined}><Icon d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6" />{profileTab[locale]}</Link>
      <CloseMenus />
      <details className="dots">
        <summary aria-label={w.nav[3]} title={w.nav[3]}><Icon d="M12 5h.01M12 12h.01M12 19h.01" /></summary>
        <div>
          {user.app_metadata?.provider !== "guest" && <Link href={`/${locale}/notices`}>{noticeWords[locale].title}</Link>}
          <Link href={`/${locale}/feedback`}>{feedbackWords[locale].title}</Link>
          <ShareButton path={user.app_metadata?.provider === "guest" ? `/${locale}` : `/${locale}/friend/${user.id}`} title="BamBookClub" label={s.shareApp} copied={s.copied} text={inviteText(locale, user.app_metadata?.provider === "guest" ? "app" : "friend")} />
          <Link href={`/${locale}/rules`}>{terms[locale].title}</Link>
          <Link href={`/${locale}/privacy`}>{account[locale].privacy}</Link>
          <Socials />
        </div>
      </details>
    </nav>
  );
}
