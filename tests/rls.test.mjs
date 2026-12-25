// Runs the migration in an in-memory Postgres with a minimal imitation of Supabase auth.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const db = new PGlite();
await db.exec(`
  create role anon; create role authenticated; create role service_role;
  create schema auth;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
`);
await db.exec(readFileSync("supabase/migrations/0001_init.sql", "utf8"));
await db.exec(readFileSync("supabase/migrations/0002_social.sql", "utf8"));
await db.exec(readFileSync("supabase/migrations/0003_friend_pages.sql", "utf8"));
await db.exec(readFileSync("supabase/migrations/0004_club_now.sql", "utf8"));
await db.exec(readFileSync("supabase/migrations/0005_covers.sql", "utf8"));
await db.exec(readFileSync("supabase/migrations/0006_book_photos.sql", "utf8"));
await db.exec(readFileSync("supabase/migrations/0007_offers.sql", "utf8"));
await db.exec(readFileSync("supabase/migrations/0008_push.sql", "utf8"));
await db.exec(readFileSync("supabase/migrations/0009_owned.sql", "utf8"));
await db.exec(readFileSync("supabase/migrations/0010_genre.sql", "utf8"));
await db.exec(readFileSync("supabase/migrations/0011_feedback.sql", "utf8"));

const [A, B, C] = ["a", "b", "c"].map((x) => `${x.repeat(8)}-0000-0000-0000-000000000000`);
await db.exec(`insert into auth.users (id) values ('${A}'),('${B}'),('${C}')`);
const as = async (uid, sql) => {
  await db.exec(`set role authenticated; set test.uid = '${uid}'`);
  try { return (await db.query(sql)).rows; } finally { await db.exec("reset role; reset test.uid"); }
};
const denied = (uid, sql) => assert.rejects(() => as(uid, sql));

const [book] = await as(A, "insert into books (title, rating) values ('Book', 4.5) returning id");
await as(A, `insert into notes (book_id, body) values ('${book.id}', 'secret')`);
await denied(A, "insert into books (title, rating) values ('Bad', 4.3)");
await denied(B, `insert into notes (book_id, body) values ('${book.id}', 'x')`);
assert.equal((await as(B, "select * from books")).length, 0);
assert.equal((await as(B, "select * from notes")).length, 0);
const photo = `insert into book_photos (book_id, data) values ('${book.id}', 'data:image/jpeg;base64,AAAA')`;
await denied(B, photo);
await as(A, photo);
assert.equal((await as(B, "select * from book_photos")).length, 0);
assert.equal((await as(A, "select export_my_data() as d"))[0].d.cover_photos.length, 1);

await denied(A, `insert into recommendations (to_id, title) values ('${B}', 'T')`);
await denied(A, `insert into friendships (addressee_id, accepted) values ('${B}', true)`);
await as(A, `insert into friendships (addressee_id) values ('${B}')`);
await as(A, "update friendships set accepted = true");
assert.equal((await as(A, "select accepted from friendships"))[0].accepted, false);
await denied(B, `update friendships set requester_id = '${C}'`);
await db.exec(`insert into profiles (id, display_name) values ('${A}', 'A'), ('${B}', 'B'), ('${C}', 'C')`);
// The invited person sees who is asking; the one asking sees no name until accepted.
assert.equal((await as(B, `select * from profiles where id = '${A}'`)).length, 1);
assert.equal((await as(A, `select * from profiles where id = '${B}'`)).length, 0);
assert.equal((await as(C, `select * from profiles where id = '${A}'`)).length, 0);
await as(B, "update friendships set accepted = true");
await as(A, `insert into recommendations (to_id, title) values ('${B}', 'T')`);

// Counts, reviews and the common list: nothing is shared before the person agrees.
await as(B, "insert into books (title, status, rating, finished_on) values ('Book', 'finished', 4, current_date)");
const seen = async (uid) => (await as(uid, "select * from reading_counts()")).map((r) => r.user_id).sort();
assert.deepEqual(await seen(A), [A]);
await as(B, "insert into sharing (counts, ratings) values (true, true)");
assert.deepEqual(await seen(A), [A, B]);
assert.deepEqual(await seen(C), [C]);
await denied(C, `insert into sharing (user_id, counts) values ('${A}', true)`);
await as(A, `insert into reviews (book_id, title, body) values ('${book.id}', 'Book', 'good')`);
assert.equal((await as(B, "select * from reviews")).length, 1);
assert.equal((await as(C, "select * from reviews")).length, 0);
await denied(B, `insert into reviews (book_id, title, body) values ('${book.id}', 'x', 'x')`);
await as(A, "insert into sharing (ratings) values (true)");
assert.equal((await as(A, "select * from top_books()")).length, 0);
await as(C, "insert into books (title, rating) values ('book ', 5)");
await as(C, "insert into sharing (ratings) values (true)");
assert.equal((await as(A, "select * from top_books()"))[0].votes, 3);
await denied(C, "select export_base_data()");

// Finished books: the owner chooses all, friends or only me. Photos follow the profile rules.
const shelf = async (who, whose) => (await as(who, `select shelf_of('${whose}') as s`))[0].s;
assert.equal(await shelf(A, B), null);
await as(B, "update sharing set shelf = 'friends'");
assert.equal((await shelf(A, B)).books[0].title, "Book");
assert.equal(await shelf(C, B), null);
await as(B, "update sharing set shelf = 'all'");
assert.equal((await shelf(C, B)).name, "B");
await denied(B, "update sharing set shelf = 'world'");
await as(B, "update sharing set shelf = 'private'");
assert.equal(await shelf(A, B), null);
// Level news: only friends in the ranking, nothing for strangers.
const news = async (uid) => (await as(uid, "select * from friend_levels()")).map((r) => [r.name, r.books]);
assert.deepEqual(await news(A), [["B", 1]]);
assert.deepEqual(await news(C), []);
await as(A, "update profiles set avatar = 'data:image/jpeg;base64,AAAA'");
await denied(A, "update profiles set avatar = 'https://example.com/x.jpg'");
assert.equal((await as(C, `select avatar from profiles where id = '${A}'`)).length, 0);

// Offers: friends see them, strangers do not, nobody offers another person's book.
const offer = `insert into offers (book_id, kind, title, name, lang, country) values ('${book.id}', 'give', 'Book', 'A', 'pl', 'PL')`;
await denied(B, offer);
await as(A, offer);
assert.equal((await as(B, "select * from offers")).length, 1);
assert.equal((await as(C, "select * from offers")).length, 0);
await as(A, "update offers set everyone = true");
assert.equal((await as(C, "select * from offers")).length, 1);
await as(C, "delete from offers");
// The contact opens only to the person whose request the owner accepted.
await as(A, `insert into offer_contacts (book_id, contact) values ('${book.id}', '@a')`);
const contacts = async (uid) => (await as(uid, "select * from offer_contacts")).length;
assert.equal(await contacts(C), 0);
await denied(C, `insert into offer_requests (book_id, name, accepted) values ('${book.id}', 'C', true)`);
await denied(A, `insert into offer_requests (book_id, name) values ('${book.id}', 'A')`);
await as(C, `insert into offer_requests (book_id, name) values ('${book.id}', 'C')`);
await as(C, "update offer_requests set accepted = true");
assert.equal(await contacts(C), 0);
assert.equal((await as(B, "select * from offer_requests")).length, 0);
await as(A, "update offer_requests set accepted = true");
assert.equal(await contacts(C), 1);
assert.equal(await contacts(B), 0);
await denied(C, `insert into offer_contacts (book_id, contact) values ('${book.id}', 'x')`);
assert.equal((await as(C, "select export_my_data() as d"))[0].d.offer_requests.length, 1);
// Messages: the two people only, nobody writes in another's name. Photos follow the offer.
const [{ id: asker }] = [{ id: C }];
// Reserved: no new requests; only the owner sets it.
await as(B, `update offers set reserved = true where book_id = '${book.id}'`);
assert.equal((await as(A, `select reserved from offers where book_id = '${book.id}'`))[0].reserved, false);
await as(A, `update offers set reserved = true where book_id = '${book.id}'`);
await denied(B, `insert into offer_requests (book_id, name) values ('${book.id}', 'B')`);
await as(A, `update offers set reserved = false where book_id = '${book.id}'`);
const say = (uid) => as(uid, `insert into offer_messages (book_id, from_id, body) values ('${book.id}', '${asker}', 'hi')`);
await say(C);
await say(A);
await assert.rejects(() => say(B));
await denied(C, `insert into offer_messages (book_id, from_id, author_id, body) values ('${book.id}', '${C}', '${A}', 'fake')`);
assert.equal((await as(B, "select * from offer_messages")).length, 0);
assert.equal((await as(A, "select * from offer_messages")).length, 2);
await denied(C, `insert into offer_photos (book_id, data) values ('${book.id}', 'data:image/jpeg;base64,AAAA')`);
await as(A, `insert into offer_photos (book_id, data) values ('${book.id}', 'data:image/jpeg;base64,AAAA')`);
assert.equal((await as(B, "select * from offer_photos")).length, 1);
assert.equal((await as(A, "select export_my_data() as d"))[0].d.offer_messages.length, 1);
// Notifications: own subscriptions only; the other side's address only inside a talk.
await as(A, "select save_push('https://fcm.googleapis.com/a', 'k', 's', 'ru')");
await assert.rejects(() => as(A, "select save_push('https://evil.example/a', 'k', 's', 'ru')"));
assert.equal((await as(B, "select * from push_subscriptions")).length, 0);
assert.equal((await as(C, `select * from push_targets_chat('${book.id}', '${C}')`)).length, 1);
assert.equal((await as(B, `select * from push_targets_chat('${book.id}', '${C}')`)).length, 0);
assert.equal((await as(B, `select * from push_targets_wanted('${book.id}')`)).length, 0);
assert.equal((await as(A, "select export_my_data() as d"))[0].d.push_subscriptions.length, 1);
await as(B, "delete from offers");
assert.equal((await as(A, "select export_my_data() as d"))[0].d.offers.length, 1);
assert.equal((await as(A, "select export_my_data() as d"))[0].d.cover_photos.length, 1);

const [club] = await as(A, "insert into clubs (name) values ('Club') returning id, invite_code");
await denied(B, `insert into club_posts (club_id, body) values ('${club.id}', 'x')`);
await denied(B, `insert into club_members values ('${club.id}', '${B}')`);
await as(B, `select join_club('${club.invite_code}')`);
await as(B, `insert into club_posts (club_id, body, is_spoiler) values ('${club.id}', 'end', true)`);
await as(A, `insert into club_posts (club_id, body) values ('${club.id}', 'hi')`);
assert.equal((await as(B, "select * from club_posts")).length, 2);
assert.equal((await as(C, "select * from club_posts")).length, 0);
// Only the owner picks the book; each member moves only their own progress.
await as(B, "update clubs set book = 'Hijack'");
await as(A, "update clubs set book = 'Solaris', meet_at = '2027-01-30 11:00'");
assert.equal((await as(B, "select book from clubs"))[0].book, "Solaris");
await as(B, "update club_members set progress = 40");
await as(C, "update club_members set progress = 99");
const progress = async () => (await as(A, "select progress from club_members order by user_id")).map((r) => r.progress);
assert.deepEqual(await progress(), [0, 40]);
await denied(B, "update club_members set progress = 101");
await as(A, "update clubs set book = 'Dune'");
assert.deepEqual(await progress(), [0, 0]);
await db.exec("insert into translation_cache values ('h','en','t')");
await denied(C, "select * from translation_cache");
await denied(C, "insert into translation_cache values ('i','en','t')");

await as(B, "insert into feedback (body, locale) values ('more colours', 'en')");
assert.equal((await as(A, "select * from feedback")).length, 0);
await denied(B, `insert into feedback (user_id, body, locale) values ('${A}', 'x', 'en')`);
await denied(B, "insert into feedback (body, locale, created_at) values ('x', 'en', '2000-01-01')");
for (let i = 0; i < 9; i++) await as(B, "insert into feedback (body, locale) values ('again', 'en')");
await denied(B, "insert into feedback (body, locale) values ('eleventh', 'en')");

const [{ export_my_data: data }] = await as(B, "select export_my_data()");
assert.equal(data.feedback.length, 10);
assert.equal(data.posts.length, 1);
assert.equal(data.sharing.counts, true);

const count = async (t) => Number((await db.query(`select count(*) n from ${t}`)).rows[0].n);
await as(B, "select delete_my_account()");
assert.equal(await count("club_posts"), 1);
assert.equal(await count("friendships"), 0);
assert.equal(await count("recommendations"), 0);
await as(A, "select delete_my_account()");
await as(C, "select delete_my_account()");
for (const t of ["profiles", "friendships", "recommendations", "books", "notes", "clubs", "club_members", "club_posts", "reviews", "sharing", "book_photos", "offers", "offer_requests", "offer_contacts", "offer_photos", "offer_messages", "push_subscriptions", "feedback"]) assert.equal(await count(t), 0, t);
console.log("RLS and GDPR cascade checks passed");
