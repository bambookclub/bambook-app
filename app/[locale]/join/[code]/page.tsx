import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isId } from "@/lib/forms";
import { isLocale } from "@/lib/i18n";
import { about } from "@/lib/profile";
import { social } from "@/lib/social";
import { createClient } from "@/lib/supabase/server";
import { joinClub } from "../../clubs/actions";

export const metadata: Metadata = { robots: { index: false } };

// Joining takes a button press, so opening a link never changes anything by itself.
export default async function Join({ params }: { params: Promise<{ locale: string; code: string }> }) {
  const { locale, code } = await params;
  if (!isLocale(locale) || !isId(code)) notFound();
  const t = social[locale];
  const user = (await (await createClient()).auth.getUser()).data.user;
  const next = `/${locale}/join/${code}`;
  if (user && !about(user.user_metadata)) redirect(`/${locale}/profile?next=${encodeURIComponent(next)}`);
  return (
    <main>
      <h1>{t.join}</h1>
      <p>{t.joinHint}</p>
      {user ? (
        <form action={joinClub}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="code" value={code} />
          <button className="button">{t.join}</button>
        </form>
      ) : (
        <p>{t.signInFirst} <Link href={`/${locale}`}>BamBook Club</Link></p>
      )}
    </main>
  );
}
