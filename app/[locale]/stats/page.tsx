import Back from "@/components/Back";
import PushKeys from "@/components/PushKeys";
import NavBar from "@/components/NavBar";
import { d1 } from "@/lib/d1/client";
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
  return { users, wishes };
}

/** Owner's page, in Russian: counts only, no names or emails. */
export default async function Stats({ params }: { params: Promise<{ locale: string }> }) {
  const { supabase, user, locale } = await requireUser((await params).locale, true);
  if (!isOwner(user)) notFound();
  const { users, wishes } = await everyone();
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
      <h1>Откуда читатели</h1>
      <p>Всего зарегистрировались: {users.length}. Заполнили профиль: {filled.length}.</p>
      {tables.map(([title, rows]) => (
        <section key={title}>
          <h2>{title}</h2>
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
