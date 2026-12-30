import Back from "@/components/Back";
import NavBar from "@/components/NavBar";
import { fixed, inboxTitle } from "@/lib/fixed";
import { inbox } from "@/lib/inbox";
import { requireUser } from "@/lib/session";
import { seenFixed } from "../books/actions";

type Props = { params: Promise<{ locale: string }> };

/** The app's messages to the reader, opened from the button on the shelf. */
export default async function Inbox({ params }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const messages = await inbox(supabase, locale);
  return (
    <main>
      <p><Back href={`/${locale}/books`} /></p>
      <h1>{inboxTitle[locale]}</h1>
      {messages.length === 0 && <p className="muted">—</p>}
      {messages.map((m) => (
        <form action={seenFixed} key={m.id}>
          <input type="hidden" name="locale" value={locale} />
          <p>{m.text}</p>
          <button className="button quiet wide">{fixed[locale][1]}</button>
        </form>
      ))}
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
