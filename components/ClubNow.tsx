import type { Words } from "@/lib/social";

export type Now = { book: string | null; meet_at: string | null };
type Member = { id: string; name: string; progress: number };
type Props = {
  t: Words; locale: string; now: Now; members: Member[]; me: string; owner: boolean; hidden: React.ReactNode;
  setNow: (form: FormData) => Promise<void>; setProgress: (form: FormData) => Promise<void>;
};

/** The club's current book, the next meeting and how far each member is. */
export default function ClubNow({ t, locale, now, members, me, owner, hidden, setNow, setProgress }: Props) {
  // meet_at has no time zone: show it exactly as typed.
  const when = now.meet_at && new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "UTC" })
    .format(new Date(now.meet_at.slice(0, 16) + "Z"));
  const mine = members.find((m) => m.id === me)?.progress ?? 0;

  return (
    <section className="now">
      {now.book && (
        <>
          <small>{t.now}</small>
          <h2>{now.book}</h2>
        </>
      )}
      {when && <p>{t.meeting}: <strong>{when}</strong></p>}
      {now.book && (
        <>
          <ul className="progress">
            {members.map((m) => (
              <li key={m.id}>
                <span>{m.name}</span>
                <progress max={100} value={m.progress} aria-label={m.name} />
                <span>{m.progress}%</span>
              </li>
            ))}
          </ul>
          <form action={setProgress} className="inline">
            {hidden}
            <label>{t.mine}
              <select name="progress" defaultValue={mine} key={mine}>
                {Array.from({ length: 11 }, (_, i) => <option key={i} value={i * 10}>{i * 10}%</option>)}
              </select>
            </label>
            <button className="button">{t.save}</button>
          </form>
        </>
      )}
      {owner && (
        <details>
          <summary>{t.plan}</summary>
          <form action={setNow} className="stack">
            {hidden}
            <label>{t.bookName}<input name="book" maxLength={300} defaultValue={now.book ?? ""} /></label>
            <label>{t.meeting}<input type="datetime-local" name="meet" defaultValue={now.meet_at?.slice(0, 16) ?? ""} /></label>
            <button className="button">{t.save}</button>
          </form>
        </details>
      )}
    </section>
  );
}
