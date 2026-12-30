import Back from "@/components/Back";
import PushKeys from "@/components/PushKeys";
import NavBar from "@/components/NavBar";
import { d1 } from "@/lib/d1/client";
import { waiting } from "@/lib/d1/data";
import { sayFixed } from "./actions";
import { notFound } from "next/navigation";
import { isOwner } from "@/lib/admin";
import { about } from "@/lib/profile";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Every reader's profile and the latest wishes, past the access rules: for the owner's page only. */
async function everyone() {
  const db = d1();
  if (!db) notFound();
  const all = async (sql: string) => (await db.prepare(sql).bind().all()).results;
  const users = (await all("select meta from users")).map((u) => ({ user_metadata: JSON.parse(String(u.meta)) as Record<string, unknown> }));
  const wishes = (await all("select id, body, locale, created_at from feedback order by created_at desc limit 100")) as { id: string; body: string; locale: string; created_at: string }[];
  // Totals only, registered readers only (no guests): no names, titles or anyone's own numbers.
  const real = "(select id from users where json_extract(meta, '$.guest') is null)";
  const since = (days: number) => `strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-${days} days')`;
  const [n] = (await all(`select
    (select count(*) from users where id in ${real}) as readers,
    (select count(*) from users where id in ${real} and created_at >= ${since(7)}) as week,
    (select count(*) from users where id in ${real} and created_at >= ${since(30)}) as month,
    (select count(distinct user_id) from books where user_id in ${real} and created_at >= ${since(7)}) as adding,
    (select count(*) from books where user_id in ${real}) as books,
    (select count(*) from books where user_id in ${real} and status = 'finished') as finished,
    (select count(*) from books where user_id in ${real} and status = 'finished' and finished_on >= strftime('%Y-01-01', 'now')) as year,
    (select count(*) from books where user_id in ${real} and status = 'reading') as reading,
    (select round(avg(rating), 1) from books where user_id in ${real}) as rating,
    (select count(*) from notes where user_id in ${real}) as notes,
    (select count(*) from friendships where accepted = 1) as friends,
    (select count(*) from clubs) as clubs`)) as Record<string, number | null>[];
  // Zero if the table is not there yet: the statistics still open.
  const hurtCount = await waiting(db).catch(() => 0);
  return { users, wishes, n, hurtCount };
}

/** Owner's page, in Russian: counts only, no names or emails. */
export default async function Stats({ params }: { params: Promise<{ locale: string }> }) {
  const { supabase, user, locale } = await requireUser((await params).locale, true);
  if (!isOwner(user)) notFound();
  const { users, wishes, n, hurtCount } = await everyone();
  const people = users.map((u) => about(u.user_metadata));
  const names = new Intl.DisplayNames(["ru"], { type: "region" });
  const count = (values: string[]) =>
    Object.entries(values.reduce<Record<string, number>>((all, v) => ({ ...all, [v]: (all[v] ?? 0) + 1 }), {}))
      .sort((a, b) => b[1] - a[1]);
  const filled = people.filter((p) => p !== null);
  const tables = [
    ["Страны", count(filled.map((p) => names.of(p.country) ?? p.country))],
    ["Города", count(filled.map((p) => (p.city ? `${p.city.trim()} (${p.country})` : "не указан")))],
    ["Возраст", count(filled.map((p) => p.age || "не указан"))],
  ] as const;

  return (
    <main>
      <p><Back href={`/${locale}/profile`} /></p>
      <h1>Статистика</h1>
      {hurtCount > 0 && (
        <form action={sayFixed}>
          <input type="hidden" name="locale" value={locale} />
          <p>Ждут исправления ошибки: <strong>{hurtCount}</strong>. Нажимайте, когда исправление уже на сайте.</p>
          <button className="button wide">Исправлено — сообщить им</button>
        </form>
      )}
      {([
        ["Читатели", [["Всего зарегистрировались", n.readers], ["Новых за 7 дней", n.week], ["Новых за 30 дней", n.month], ["Добавляли книги за 7 дней", n.adding]]],
        ["Книги", [["Всего добавлено", n.books], ["Прочитано", n.finished], ["Прочитано в этом году", n.year], ["Читают сейчас", n.reading], ["Средняя оценка", n.rating ?? "—"]]],
        ["Общение", [["Заметки и цитаты", n.notes], ["Пары друзей", n.friends], ["Клубы", n.clubs]]],
      ] as const).map(([title, rows]) => (
        <section key={title}>
          <h2>{title}</h2>
          <dl className="stats">{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </section>
      ))}
      <h2>Откуда читатели</h2>
      <p>Заполнили профиль: {filled.length}.</p>
      {tables.map(([title, rows]) => (
        <section key={title}>
          <h3>{title}</h3>
          <ul className="cards">{rows.map(([label, n]) => <li key={label}>{label}: <strong>{n}</strong></li>)}</ul>
        </section>
      ))}
      <section>
        <h2>Отзывы и пожелания</h2>
        {wishes.length === 0 ? <p className="muted">Пока нет.</p> : (
          <ul className="cards">{wishes.map((w) => <li key={w.id}><p className="wish">{w.body}</p><small className="muted">{new Date(w.created_at).toLocaleDateString("ru")} · {w.locale}</small></li>)}</ul>
        )}
      </section>
      {!process.env.VAPID_PRIVATE_KEY && <PushKeys />}
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
