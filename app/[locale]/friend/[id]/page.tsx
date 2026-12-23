import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isId } from "@/lib/forms";
import { isLocale } from "@/lib/i18n";
import { about } from "@/lib/profile";
import { social } from "@/lib/social";
import { createClient } from "@/lib/supabase/server";
import { requestFriend } from "../../friends/actions";

export const metadata: Metadata = { robots: { index: false } };

export default async function Invitation({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !isId(id)) notFound();
  const t = social[locale];
  const user = (await (await createClient()).auth.getUser()).data.user;
  const next = `/${locale}/friend/${id}`;
  if (user && !about(user.user_metadata)) redirect(`/${locale}/profile?next=${encodeURIComponent(next)}`);
  return (
    <main>
      <h1>{t.addFriend}</h1>
      {!user && <p>{t.signInFirst} <Link href={`/${locale}`}>BamBook Club</Link></p>}
      {user?.id === id && <p>{t.yourself}</p>}
      {user && user.id !== id && (
        <form action={requestFriend} className="stack">
          <p>{t.addFriendHint}</p>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="other" value={id} />
          <button className="button">{t.addFriend}</button>
        </form>
      )}
    </main>
  );
}
