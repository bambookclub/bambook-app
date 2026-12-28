import Link from "next/link";
import { diary } from "@/lib/diary";
import { pace } from "@/lib/pace";
import type { Locale } from "@/lib/i18n";
import { profileWords } from "@/lib/profile";
import { social } from "@/lib/social";
import { swap } from "@/lib/swap";

const icons = {
  books: <path d="M5 4h3v16H5zM10 4h3v16h-3zM15.2 4.8l2.9-.8 4 15.4-2.9.8z" />,
  swap: <path d="M4 8h14l-4-4M20 16H6l4 4" />,
  friends: <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M17.500 14.300c2.400.7 3.700 2.700 4 5.700" />,
  clubs: <path d="M12 6c-2-1.600-4.700-2-8-1.500v14c3.300-.5 6-.1 8 1.500 2-1.600 4.700-2 8-1.500v-14c-3.300-.5-6-.1-8 1.500zM12 6v14" />,
  days: <path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M8 14h2M14 14h2M8 18h2" />,
  profile: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 21c.6-4.500 3.500-6.500 7.500-6.500s6.900 2 7.500 6.500" />,
};

/** The sections of the app as phone-style icons. Visitors sign in first and land on the chosen page. */
export default function AppGrid({ locale, signedIn, canSignIn }: { locale: Locale; signedIn: boolean; canSignIn: boolean }) {
  const apps = [
    ["books", "books", diary[locale].myBooks],
    ["swap", "swap", swap[locale].title],
    ["friends", "friends", social[locale].friends],
    ["clubs", "clubs", social[locale].clubs],
    ["days", "reading", pace[locale].open],
    ["profile", "profile", profileWords[locale].title],
  ] as const;
  return (
    <nav>
      <ul className="apps">
        {apps.map(([icon, path, label]) => {
          const inside = (
            <>
              <span className={`icon ${icon}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true">{icons[icon]}</svg>
              </span>
              <span>{label}</span>
            </>
          );
          return (
            <li key={icon}>
              {signedIn ? (
                <Link href={`/${locale}/${path}`}>{inside}</Link>
              ) : canSignIn ? (
                <form method="post" action="/auth/login">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="next" value={`/${locale}/${path}`} />
                  <button>{inside}</button>
                </form>
              ) : (
                <span className="off">{inside}</span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
