import Back from "@/components/Back";
import Block from "@/components/Block";
import Cover from "@/components/Cover";
import NavBar from "@/components/NavBar";
import SimilarAsk from "@/components/SimilarAsk";
import { mend } from "@/lib/books";
import { diary } from "@/lib/diary";
import { about } from "@/lib/profile";
import { requireMember } from "@/lib/session";
import { similar } from "@/lib/similar";
import { mySharing } from "@/lib/together";
import { setSimilar, wantBook } from "../together/actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> };
type Reader = { id: string; name: string; shared: number; books: { title: string; author: string | null; cover: string | null }[] };

export default async function Similar({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireMember((await params).locale);
  const w = similar[locale];
  const [sharing, found, profile] = await Promise.all([
    mySharing(supabase, user.id),
    supabase.rpc("similar_readers"),
    supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
  ]);
  const readers = (found.data ?? []) as Reader[];
  const name = String(profile.data?.display_name ?? "");
  // A nickname the person has seen and saved is needed before they can be shown.
  const named = Boolean(about(user.user_metadata) && name);

  return (
    <main>
      <p><Back href={`/${locale}/friends`} /></p>
      <h1>{w.title}</h1>
      {(found.error || (await searchParams).error) && <p role="alert">{diary[locale].error}</p>}
      {named && sharing && sharing.similar === null && <SimilarAsk locale={locale} name={name} />}
      {named && sharing && sharing.similar !== null && (
        <form action={setSimilar} className="stack">
          <input type="hidden" name="locale" value={locale} />
          {sharing.similar && <p className="muted">{w.shown.replace("{n}", name)}</p>}
          <button className="button quiet" name="answer" value={sharing.similar ? "no" : "yes"}>{sharing.similar ? w.stop : w.start}</button>
        </form>
      )}
      {!found.error && readers.length === 0 && <p>{w.empty}</p>}
      {readers.map((r) => (
        <section key={r.id}>
          <h2>{r.name}</h2>
          <p className="muted">{w.common.replace("{k}", String(r.shared))}</p>
          <ul className="cards">
            {r.books.map((b) => (
              <li key={`${b.title}-${b.author}`} className="found">
                <Cover title={b.title} author={b.author} src={b.cover} lazy />
                <div>
                  <strong>{b.title}</strong>
                  {b.author && <p className="muted">{mend(b.author)}</p>}
                  <form action={wantBook}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="title" value={b.title} />
                    <input type="hidden" name="author" value={b.author ?? ""} />
                    <input type="hidden" name="cover" value={b.cover ?? ""} />
                    <button className="button quiet">{w.want}</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
          <Block locale={locale} other={r.id} about={`BamBookClub: ${r.name} (${r.id})`} />
        </section>
      ))}
      <NavBar locale={locale} supabase={supabase} user={user} here="friends" />
    </main>
  );
}
