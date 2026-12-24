import Link from "next/link";
import ShareButton from "./ShareButton";
import { account } from "@/lib/account";
import { top } from "@/lib/diary";
import type { Locale } from "@/lib/i18n";
import { profileWords } from "@/lib/profile";
import { shelf } from "@/lib/shelf";
import { social } from "@/lib/social";

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export default function NavBar({ locale, userId, owner }: { locale: Locale; userId: string; owner: boolean }) {
  const w = shelf[locale];
  const s = social[locale];
  return (
    <nav className="tabs">
      <Link href={`/${locale}/books`} aria-current="page"><Icon d="M5 4v16M10 4v16M14 5l5 14M3 21h18" />{w.nav[0]}</Link>
      <Link href={`/${locale}/year`}><Icon d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" />{w.nav[1]}</Link>
      <Link href={`/${locale}/books/add`} className="plus" aria-label={w.addBook}><Icon d="M12 5v14M5 12h14" /></Link>
      <Link href={`/${locale}/friends`}><Icon d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 7M18 15c2.5.7 4 2.7 4 6" />{w.nav[2]}</Link>
      <details>
        <summary><Icon d="M5 12h.01M12 12h.01M19 12h.01" />{w.nav[3]}</summary>
        <div>
          <Link href={`/${locale}/clubs`}>{s.clubs}</Link>
          <Link href={`/${locale}/books/top`}>{top[locale].title}</Link>
          <Link href={`/${locale}/profile`}>{profileWords[locale].title}</Link>
          <Link href={`/${locale}/account`}>{account[locale].title}</Link>
          {owner && <Link href={`/${locale}/stats`}>Статистика читателей</Link>}
          <ShareButton path={`/${locale}/friend/${userId}`} title="BamBookClub" label={s.shareApp} copied={s.copied} />
        </div>
      </details>
    </nav>
  );
}
