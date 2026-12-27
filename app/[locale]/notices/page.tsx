import Back from "@/components/Back";
import NavBar from "@/components/NavBar";
import NotifyButton from "@/components/NotifyButton";
import Send from "@/components/Send";
import { extra } from "@/lib/extra";
import { kinds, noticeWords } from "@/lib/notices";
import { requireUser } from "@/lib/session";
import { saveNotices } from "../profile/actions";
import { savePush } from "../push";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ saved?: string }> };

/** Which messages reach the phone; opened from the three dots. */
export default async function Notices({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const w = noticeWords[locale];
  const { saved } = await searchParams;
  const quiet = user.user_metadata?.bb_quiet as string[] | undefined;
  return (
    <main>
      <p><Back href={`/${locale}/profile`} /></p>
      <h1>{w.title}</h1>
      <NotifyButton publicKey={process.env.VAPID_PUBLIC_KEY ?? ""} save={savePush} locale={locale} w={extra[locale]} />
      {user.app_metadata?.provider !== "guest" && (
        <form action={saveNotices} className="stack">
          <input type="hidden" name="locale" value={locale} />
          {kinds.map((k) => (
            <label key={k} className="check"><input type="checkbox" name="kind" value={k} defaultChecked={!quiet?.includes(k)} /> {w[k]}</label>
          ))}
          <Send label={w.save} />
          {saved && <p role="status">✓</p>}
        </form>
      )}
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
