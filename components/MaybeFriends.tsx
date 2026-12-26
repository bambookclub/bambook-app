import type { SupabaseClient } from "@supabase/supabase-js";
import Reader from "./Reader";
import { maybe } from "@/lib/maybe";
import { possibleFriends } from "@/lib/visits";
import { social } from "@/lib/social";
import type { Locale } from "@/lib/i18n";
import { hideVisit, requestFriend } from "@/app/[locale]/friends/actions";

export default async function MaybeFriends({ locale, supabase }: { locale: Locale; supabase: SupabaseClient }) {
  const list = await possibleFriends(supabase);
  if (!list.length) return null;
  const w = maybe[locale];
  return (
    <section>
      <h2>{w.title}</h2>
      <ul className="cards">
        {list.map((p) => (
          <li key={p.other}>
            <p className="person">
              <Reader name={p.name} photo={p.avatar ?? undefined} level={-1} />
              <strong>{p.name}</strong>
            </p>
            <p className="muted">{p.opened_mine ? w.opened : w.invited}</p>
            <form className="row">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="other" value={p.other} />
              <button className="button" formAction={requestFriend}>{social[locale].addFriend}</button>
              <button className="button quiet" formAction={hideVisit}>{w.hide}</button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
