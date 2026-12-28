import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isId } from "@/lib/forms";
import { dictionaries, isLocale } from "@/lib/i18n";
import { about } from "@/lib/profile";
import { social } from "@/lib/social";
import { maybe } from "@/lib/maybe";
import { install } from "@/lib/install";
import { extra } from "@/lib/extra";
import InstallApp from "@/components/InstallApp";
import { notify } from "@/lib/push";
import { mySharing, together } from "@/lib/together";
import { createClient, googleEnabled } from "@/lib/supabase/server";
import { requestFriend } from "../../friends/actions";

export const metadata: Metadata = { robots: { index: false } };

export default async function Invitation({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !isId(id)) notFound();
  const t = social[locale];
  const supabase = await createClient();
  const user = (await supabase.auth.getUser()).data.user;
  const next = `/${locale}/friend/${id}`;
  if (user && !about(user.user_metadata)) redirect(`/${locale}/profile?next=${encodeURIComponent(next)}`);
  // Both of them will see each other as a possible friend, and the owner is told once.
  if (user && user.id !== id && (await supabase.rpc("opened_link", { p_owner: id })).data === true) {
    await notify(supabase, "push_targets_link", { p_owner: id }, "maybe", "/friends");
  }
  if (user?.app_metadata?.provider === "guest") redirect(`/${locale}/profile?members=1`);
  const w = together[locale];
  const ready = Boolean(user && (await mySharing(supabase, user.id)));
  return (
    <main>
      <h1>{t.addFriend}</h1>
      {!user && (await googleEnabled()) && (
        <form method="post" action="/auth/login" className="stack">
          <p>{t.addFriendHint}</p>
          <p className="muted">{maybe[locale].signNote}</p>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="next" value={next} />
          <button className="button">{dictionaries[locale].signIn}</button>
          <p><Link href={`/${locale}`}>BamBookClub</Link></p>
        </form>
      )}
      {user?.id === id && <p>{t.yourself}</p>}
      {user && user.id !== id && (
        <form action={requestFriend} className="stack">
          <p>{t.addFriendHint}</p>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="other" value={id} />
          {ready && (["friend", "acquaintance"] as const).map((kind) => (
            <label key={kind} className="check">
              <input type="radio" name="kind" value={kind} defaultChecked={kind === "friend"} /> {w[kind]}
            </label>
          ))}
          <button className="button">{t.addFriend}</button>
        </form>
      )}
      <section>
        <h2>{install[locale].title}</h2>
        <InstallApp label={extra[locale].install} iphone={extra[locale].iphone} />
        <ul className="cards">
          <li><strong>Android</strong><p>{install[locale].android}</p><p>{install[locale].samsung}</p></li>
          <li><strong>iPhone</strong><p>{install[locale].iphone}</p></li>
        </ul>
      </section>
    </main>
  );
}
