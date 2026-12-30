// The scenarios of tests/rls.test.mjs against the D1 data layer: who sees what is now decided in code.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { dataClient, ownerDevices, noteHurt, waiting, markFixed } from "../lib/d1/data.ts";
import { signedUp } from "../lib/d1/auth.ts";

const raw = new DatabaseSync(":memory:");
raw.exec(readFileSync("d1/migrations/0001_init.sql", "utf8"));
raw.exec(readFileSync("d1/migrations/0002_wishlist.sql", "utf8"));
raw.exec(readFileSync("d1/migrations/0003_link_visits.sql", "utf8"));
raw.exec(readFileSync("d1/migrations/0004_reading_log.sql", "utf8"));
raw.exec(readFileSync("d1/migrations/0005_reading_start.sql", "utf8"));
raw.exec(readFileSync("d1/migrations/0006_block_hide.sql", "utf8"));
raw.exec(readFileSync("d1/migrations/0007_reactions.sql", "utf8"));
raw.exec(readFileSync("d1/migrations/0008_reading_time.sql", "utf8"));
raw.exec(readFileSync("d1/migrations/0009_similar.sql", "utf8"));
raw.exec(readFileSync("d1/migrations/0010_page_errors.sql", "utf8"));
raw.exec("pragma foreign_keys = on");
const statement = (text, args = []) => ({ bind: (...v) => statement(text, v), all: async () => ({ results: raw.prepare(text).all(...args).map((r) => ({ ...r })) }) });
const db = {
  prepare: (text) => statement(text),
  batch: async (all) => { raw.exec("begin"); try { for (const s of all) await s.all(); raw.exec("commit"); } catch (e) { raw.exec("rollback"); throw e; } },
};

const [A, B, C] = ["a", "b", "c"].map((x) => `${x.repeat(8)}-0000-0000-0000-000000000000`);
for (const id of [A, B, C]) raw.prepare("insert into users (id, email) values (?, ?)").run(id, `${id[0]}@x`);
const [a, b, c, nobody] = [A, B, C, null].map((id) => dataClient(db, id));
const ok = async (q) => { const r = await q; assert.equal(r.error, null, r.error?.message); return r.data; };
const no = async (q) => { const r = await q; assert.notEqual(r.error, null, "should be refused"); };
const size = async (q) => (await ok(q)).length;

assert.ok((await nobody.from("books").select("*")).error);

// A barcode's title and author are shared, never the owner; the reader's own and guests' books are not offered.
await ok(a.from("books").insert({ title: "Scanned", author: "Writer", isbn: "9786178691547" }));
assert.deepEqual(await ok(b.rpc("known_isbn", { p_isbn: "9786178691547" })), [{ title: "Scanned", author: "Writer" }]);
assert.equal((await ok(a.rpc("known_isbn", { p_isbn: "9786178691547" }))).length, 0);
raw.prepare("update users set meta = '{\"guest\":true}' where id = ?").run(A);
assert.equal((await ok(b.rpc("known_isbn", { p_isbn: "9786178691547" }))).length, 0);
raw.prepare("update users set meta = '{}' where id = ?").run(A);
await ok(a.from("books").delete().eq("isbn", "9786178691547"));
// Books typed by hand are shared by name only: never the reader's own, hidden, guests', authorless or catalogue ones.
await ok(a.from("books").insert({ title: "Typed", author: "Writer" }));
await ok(a.from("books").insert({ title: "Secret", author: "Writer", hidden: true }));
await ok(a.from("books").insert({ title: "Nameless" }));
await ok(a.from("books").insert({ title: "Listed", author: "Writer", legal_url: "https://openlibrary.org/works/OL1W" }));
assert.deepEqual(await ok(b.rpc("typed_books")), [{ title: "Typed", author: "Writer" }]);
assert.equal((await ok(a.rpc("typed_books"))).length, 0);
raw.prepare("update users set meta = '{\"guest\":true}' where id = ?").run(A);
assert.equal((await ok(b.rpc("typed_books"))).length, 0);
raw.prepare("update users set meta = '{}' where id = ?").run(A);
await ok(a.from("books").delete().eq("author", "Writer"));
await ok(a.from("books").delete().eq("title", "Nameless"));
const book = await ok(a.from("books").insert({ title: "Book", rating: 4.5 }).select("id").single());
await ok(a.from("notes").insert({ book_id: book.id, body: "secret" }));
await no(a.from("books").insert({ title: "Bad", rating: 4.3 }));
await no(b.from("notes").insert({ book_id: book.id, body: "x" }));
await no(b.from("books").insert({ user_id: A, title: "planted" }));
assert.equal(await size(b.from("books").select("*")), 0);
assert.equal(await size(b.from("notes").select("*")), 0);
await ok(b.from("books").update({ title: "Hijack" }).eq("id", book.id));
await ok(b.from("books").delete().eq("id", book.id));
assert.equal((await ok(a.from("books").select("title").eq("id", book.id).single())).title, "Book");
await no(a.from("books").update({ user_id: B }).eq("id", book.id));
await no(a.from("books").select("title; drop table books"));
const photo = { book_id: book.id, data: "data:image/jpeg;base64,AAAA" };
await no(b.from("book_photos").insert(photo));
await ok(a.from("book_photos").upsert(photo));
await no(b.from("book_photos").upsert(photo));
assert.equal(await size(b.from("book_photos").select("*")), 0);
assert.equal((await ok(a.rpc("export_my_data"))).cover_photos.length, 1);

// Timed minutes: the owner's to add, never negative, part of the download.
await ok(a.from("books").update({ minutes: 25 }).eq("id", book.id));
await ok(b.from("books").update({ minutes: 999 }).eq("id", book.id));
await no(a.from("books").update({ minutes: -1 }).eq("id", book.id));
assert.equal((await ok(a.rpc("export_my_data"))).books.find((x) => x.id === book.id).minutes, 25);

// The reading counter is its owner's alone.
const mark = { book_id: book.id, day: "2026-12-01", pos: 10, total: 300, unit: "page" };
await no(b.from("reading_log").insert(mark));
await ok(a.from("reading_log").upsert(mark, { onConflict: "book_id,day" }));
await ok(a.from("reading_log").upsert({ ...mark, pos: 34 }, { onConflict: "book_id,day" }));
await no(b.from("reading_log").upsert(mark, { onConflict: "book_id,day" }));
await no(a.from("reading_log").insert({ ...mark, day: "2026-12-02", pos: 301 }));
assert.equal(await size(b.from("reading_log").select("*")), 0);
assert.deepEqual((await ok(a.rpc("export_my_data"))).reading_log.map((r) => r.pos), [34]);
// "I began it today" survives a second mark that does not mention it.
await ok(a.from("reading_log").update({ fresh: true }).eq("book_id", book.id));
await ok(a.from("reading_log").upsert({ ...mark, pos: 40 }, { onConflict: "book_id,day" }));
assert.equal((await ok(a.from("reading_log").select("fresh").eq("book_id", book.id).single())).fresh, true);

await no(a.from("recommendations").insert({ to_id: B, title: "T" }));
await no(a.from("friendships").insert({ addressee_id: B, accepted: true }));
await ok(a.from("friendships").insert({ addressee_id: B }));
await ok(a.from("friendships").update({ accepted: true }).eq("addressee_id", B));
assert.equal((await ok(a.from("friendships").select("accepted")))[0].accepted, false);
await no(b.from("friendships").update({ requester_id: C }).eq("requester_id", A));
for (const [who, id, name] of [[a, A, "A"], [b, B, "B"], [c, C, "C"]]) await ok(who.from("profiles").upsert({ id, display_name: name }, { onConflict: "id" }));
await no(c.from("profiles").upsert({ id: A, display_name: "x" }, { onConflict: "id" }));
assert.equal(await size(b.from("profiles").select("*").eq("id", A)), 1);
assert.equal(await size(a.from("profiles").select("*").eq("id", B)), 0);
assert.equal(await size(c.from("profiles").select("*").eq("id", A)), 0);
await ok(b.from("friendships").update({ accepted: true }).eq("requester_id", A));
await ok(a.from("recommendations").insert({ to_id: B, title: "T" }));
assert.equal(await size(c.from("recommendations").select("*")), 0);
assert.equal(await size(c.from("friendships").select("*").or(`and(requester_id.eq.${A},addressee_id.eq.${B}),and(requester_id.eq.${B},addressee_id.eq.${A})`)), 0);

const day = new Date().toISOString().slice(0, 10);
await ok(b.from("books").insert({ title: "Book", status: "finished", rating: 4, finished_on: day }));
const seen = async (who) => (await ok(who.rpc("reading_counts"))).map((r) => r.user_id).sort();
assert.deepEqual(await seen(a), [A]);
await ok(b.from("sharing").upsert({ counts: true, ratings: true }, { onConflict: "user_id" }));
assert.deepEqual(await seen(a), [A, B]);
assert.deepEqual(await seen(c), [C]);
await no(c.from("sharing").insert({ user_id: A, counts: true }));
await ok(a.from("reviews").upsert({ book_id: book.id, title: "Book", body: "good" }, { onConflict: "book_id" }));
assert.equal(await size(b.from("reviews").select("*")), 1);
assert.equal(await size(c.from("reviews").select("*")), 0);
await no(b.from("reviews").upsert({ book_id: book.id, title: "x", body: "x" }, { onConflict: "book_id" }));
await ok(a.from("sharing").upsert({ ratings: true }, { onConflict: "user_id" }));
assert.equal((await ok(a.rpc("top_books"))).length, 0);
await ok(c.from("books").insert({ title: "BOOK ", rating: 5 }));
await ok(c.from("sharing").upsert({ ratings: true }, { onConflict: "user_id" }));
assert.equal((await ok(a.rpc("top_books")))[0].votes, 3);

const shelf = async (who, reader) => ok(who.rpc("shelf_of", { reader }));
assert.equal(await shelf(a, B), null);
await ok(b.from("sharing").upsert({ shelf: "friends" }, { onConflict: "user_id" }));
assert.equal((await ok(b.from("sharing").select("*").single())).counts, true);
assert.equal((await shelf(a, B)).books[0].title, "Book");
assert.equal(await shelf(c, B), null);
await ok(b.from("sharing").upsert({ shelf: "all" }, { onConflict: "user_id" }));
assert.equal((await shelf(c, B)).name, "B");
await no(b.from("sharing").upsert({ shelf: "world" }, { onConflict: "user_id" }));
await ok(b.from("sharing").upsert({ shelf: "private" }, { onConflict: "user_id" }));
assert.equal(await shelf(a, B), null);
const news = async (who) => (await ok(who.rpc("friend_levels"))).map((r) => [r.name, r.books]);
assert.deepEqual(await news(a), [["B", 1]]);
assert.deepEqual(await news(c), []);
await ok(a.from("profiles").update({ avatar: "data:image/jpeg;base64,AAAA" }).eq("id", A));
await no(a.from("profiles").update({ avatar: "https://example.com/x.jpg" }).eq("id", A));
assert.equal(await size(c.from("profiles").select("avatar").eq("id", A)), 0);

const offer = { book_id: book.id, kind: "give", title: "Book", name: "A", lang: "pl", country: "PL" };
await no(b.from("offers").upsert(offer, { onConflict: "book_id" }));
await ok(a.from("offers").upsert(offer, { onConflict: "book_id" }));
await no(b.from("offers").upsert({ ...offer, name: "B" }, { onConflict: "book_id" }));
assert.equal(await size(b.from("offers").select("*")), 1);
assert.equal(await size(c.from("offers").select("*")), 0);
await no(c.from("offer_requests").insert({ book_id: book.id, name: "C" }));
await ok(a.from("offers").update({ everyone: true }).eq("book_id", book.id));
assert.equal((await ok(c.from("offers").select("*")))[0].everyone, true);
await ok(c.from("offers").delete().eq("book_id", book.id));
await ok(a.from("offer_contacts").upsert({ book_id: book.id, contact: "@a" }, { onConflict: "book_id" }));
const contacts = (who) => size(who.from("offer_contacts").select("*"));
assert.equal(await contacts(c), 0);
await no(c.from("offer_requests").insert({ book_id: book.id, name: "C", accepted: true }));
await no(a.from("offer_requests").insert({ book_id: book.id, name: "A" }));
await ok(c.from("offer_requests").insert({ book_id: book.id, name: "C" }));
await ok(c.from("offer_requests").update({ accepted: true }).eq("book_id", book.id));
assert.equal(await contacts(c), 0);
assert.equal(await size(b.from("offer_requests").select("*")), 0);
await ok(a.from("offer_requests").update({ accepted: true }).eq("book_id", book.id).eq("from_id", C));
assert.equal(await contacts(c), 1);
assert.equal(await contacts(b), 0);
await no(c.from("offer_contacts").upsert({ book_id: book.id, contact: "x" }, { onConflict: "book_id" }));
await ok(b.from("offers").update({ reserved: true }).eq("book_id", book.id));
assert.equal((await ok(a.from("offers").select("reserved").eq("book_id", book.id).single())).reserved, false);
await ok(a.from("offers").update({ reserved: true }).eq("book_id", book.id));
await no(b.from("offer_requests").insert({ book_id: book.id, name: "B" }));
await ok(a.from("offers").update({ reserved: false }).eq("book_id", book.id));
const say = (who, more = {}) => who.from("offer_messages").insert({ book_id: book.id, from_id: C, body: "hi", ...more });
await ok(say(c));
await ok(say(a));
await no(say(b));
await no(say(c, { author_id: A }));
assert.equal(await size(b.from("offer_messages").select("*")), 0);
assert.equal(await size(a.from("offer_messages").select("*")), 2);
await no(c.from("offer_photos").upsert(photo, { onConflict: "book_id" }));
await ok(a.from("offer_photos").upsert(photo, { onConflict: "book_id" }));
assert.equal(await size(b.from("offer_photos").select("*")), 1);

await ok(a.rpc("save_push", { p_endpoint: "https://fcm.googleapis.com/a", p_p256dh: "k", p_auth: "s", p_locale: "ru" }));
await no(a.rpc("save_push", { p_endpoint: "https://evil.example/a", p_p256dh: "k", p_auth: "s", p_locale: "ru" }));
// The server's alarm goes to the owner's phones only, and only for a Google sign-in; no reader can ask for them.
const mail = raw.prepare("select email from users where id = ?").get(A).email;
raw.prepare("update users set google_id = 'g-owner' where id = ?").run(A);
assert.deepEqual((await ownerDevices(db, [mail.toLowerCase()])).map((d) => d.endpoint), ["https://fcm.googleapis.com/a"]);
assert.equal((await ownerDevices(db, ["nobody@example.com"])).length, 0);
await no(a.rpc("ownerDevices", {}));
// A reader who met a broken page is remembered once, hears it is fixed, and can put the message away. Only theirs.
await noteHurt(db, A, "/ru/books/add");
await noteHurt(db, A, "/ru/books");
assert.equal(await waiting(db), 1);
await no(b.from("page_errors").insert({ user_id: B, page: "x" }));
assert.equal(await size(b.from("page_errors").select("*")), 0);
assert.equal((await markFixed(db)).length, 1);
assert.equal(await waiting(db), 0);
assert.equal((await ok(a.rpc("export_my_data"))).page_errors.length, 1);
await ok(b.from("page_errors").delete().eq("user_id", A));
assert.equal(await size(a.from("page_errors").select("*")), 1);
await ok(a.from("page_errors").delete().eq("user_id", A));
assert.equal(await size(a.from("page_errors").select("*")), 0);
await noteHurt(db, A, "/ru/books");
await no(a.from("push_subscriptions").insert({ endpoint: "https://x", p256dh: "k", auth: "s", locale: "ru" }));
assert.equal(await size(b.from("push_subscriptions").select("*")), 0);
const chat = (who) => ok(who.rpc("push_targets_chat", { p_book: book.id, p_from: C }));
assert.equal((await chat(c)).length, 1);
// The receiver's own switch silences that kind, and only that kind.
const quiet = (kinds) => raw.prepare("update users set meta = ? where id = ?").run(JSON.stringify({ bb_quiet: kinds }), A);
quiet(["swap"]);
assert.equal((await chat(c)).length, 0);
quiet(["reactions", "wanted"]);
assert.equal((await chat(c)).length, 1);
quiet([]);
assert.equal((await chat(b)).length, 0);
assert.equal((await ok(b.rpc("push_targets_wanted", { p_book: book.id }))).length, 0);
await ok(b.from("offers").delete().eq("book_id", book.id));
assert.equal((await ok(a.rpc("export_my_data"))).offers.length, 1);

// A friend's code: finds exactly that reader, never the caller, nothing for junk.
const six = (id) => String(parseInt(id.slice(0, 8), 16) % 1000000).padStart(6, "0");
assert.deepEqual((await ok(a.rpc("find_code", { p_code: six(B) }))).map((r) => r.id).includes(B), true);
assert.equal((await ok(a.rpc("find_code", { p_code: six(A) }))).some((r) => r.id === A), false);
assert.equal((await ok(a.rpc("find_code", { p_code: "%" }))).length, 0);

const club = await ok(a.from("clubs").insert({ name: "Club" }).select("id").single());
const { invite_code } = await ok(a.from("clubs").select("invite_code").eq("id", club.id).single());
await no(b.from("club_posts").insert({ club_id: club.id, body: "x" }));
await no(b.from("club_members").insert({ club_id: club.id, user_id: B }));
assert.equal(await size(b.from("clubs").select("*")), 0);
await ok(b.rpc("join_club", { code: invite_code }));
await ok(b.from("club_posts").insert({ club_id: club.id, body: "end", is_spoiler: true }));
await ok(a.from("club_posts").insert({ club_id: club.id, body: "hi" }));
assert.equal(await size(b.from("club_posts").select("*")), 2);
assert.equal(await size(c.from("club_posts").select("*")), 0);
await ok(b.from("clubs").update({ book: "Hijack" }).eq("id", club.id));
await ok(a.from("clubs").update({ book: "Solaris", meet_at: "2027-01-30T11:00" }).eq("id", club.id));
assert.equal((await ok(b.from("clubs").select("book")))[0].book, "Solaris");
await ok(b.from("club_members").update({ progress: 40 }).eq("club_id", club.id));
await ok(c.from("club_members").update({ progress: 99 }).eq("club_id", club.id));
const progress = async () => (await ok(a.from("club_members").select("progress").order("user_id"))).map((r) => r.progress);
assert.deepEqual(await progress(), [0, 40]);
await no(b.from("club_members").update({ progress: 101 }).eq("club_id", club.id));
await ok(a.from("clubs").update({ book: "Dune" }).eq("id", club.id));
assert.deepEqual(await progress(), [0, 0]);

await ok(b.from("feedback").insert({ body: "more colours", locale: "en" }));
assert.equal(await size(a.from("feedback").select("*")), 0);
await no(b.from("feedback").insert({ user_id: A, body: "x", locale: "en" }));
await no(b.from("feedback").insert({ body: "x", locale: "en", created_at: "2000-01-01" }));
for (let i = 0; i < 9; i++) await ok(b.from("feedback").insert({ body: "again", locale: "en" }));
await no(b.from("feedback").insert({ body: "eleventh", locale: "en" }));

const data = await ok(b.rpc("export_my_data"));
assert.equal(data.feedback.length, 10);
assert.equal(data.posts.length, 1);
assert.equal(data.sharing.counts, true);

// More than 100 rows and ids at once, as an import does.
const many = await ok(c.from("books").insert(Array.from({ length: 150 }, (_, i) => ({ title: `n${i}`, author: null, status: "planned" }))).select("id"));
assert.equal(await size(c.from("books").select("id").in("id", many.map((m) => m.id))), 150);
assert.equal((await c.from("books").select("id", { count: "exact", head: true })).count, 151);

const count = (t) => Number(raw.prepare(`select count(*) n from ${t}`).get().n);
await ok(b.rpc("delete_my_account"));
assert.equal(count("club_posts"), 1);
assert.equal(count("friendships"), 0);
assert.equal(count("recommendations"), 0);
await ok(a.rpc("delete_my_account"));
await ok(c.rpc("delete_my_account"));
for (const t of ["users", "profiles", "friendships", "recommendations", "books", "notes", "clubs", "club_members", "club_posts", "reviews", "sharing", "book_photos", "offers", "offer_requests", "offer_contacts", "offer_photos", "offer_messages", "push_subscriptions", "feedback", "page_errors"]) assert.equal(count(t), 0, t);
console.log("D1 access rules and GDPR checks passed");

// ---- Wishlist: friends mark gifts, the owner never sees them ----
{
  const [x, y, z, s] = ["1", "2", "3", "4"].map((n) => `${n.repeat(8)}-0000-0000-0000-000000000000`);
  for (const id of [x, y, z, s]) raw.prepare("insert into users (id, email) values (?, ?)").run(id, `${id[0]}@w`);
  for (const f of [y, z]) raw.prepare("insert into friendships (requester_id, addressee_id, accepted) values (?, ?, 1)").run(x, f);
  const [owner, f1, f2, stranger] = [x, y, z, s].map((id) => dataClient(db, id));
  const w = await ok(owner.from("wishes").insert({ title: "Gift" }).select("id").single());
  assert.equal(await size(stranger.from("wishes").select("*")), 0);
  assert.equal(await size(f1.from("wishes").select("*")), 1);
  await no(stranger.from("gifts").insert({ wish_id: w.id }));
  await no(owner.from("gifts").insert({ wish_id: w.id }));
  await ok(f1.from("gifts").insert({ wish_id: w.id }));
  await no(f2.from("gifts").insert({ wish_id: w.id }));
  assert.equal(await size(owner.from("gifts").select("*")), 0);
  assert.equal(await size(stranger.from("gifts").select("*")), 0);
  assert.equal(await size(f2.from("gifts").select("*")), 1);
  await ok(f2.from("gifts").delete().eq("wish_id", w.id));
  assert.equal(await size(f1.from("gifts").select("*")), 1);
  await ok(f1.from("friendships").delete().eq("requester_id", x).eq("addressee_id", y));
  assert.equal(await size(f2.from("gifts").select("*")), 0);
  await ok(f2.from("gifts").insert({ wish_id: w.id }));
  assert.equal((await ok(f2.rpc("export_my_data"))).gifts.length, 1);
  await ok(owner.rpc("delete_my_account"));
  for (const t of ["wishes", "gifts"]) assert.equal(raw.prepare(`select count(*) as n from ${t}`).get().n, 0);
  console.log("wishlist rules: ok");
}

// ---- Possible friends from an opened invitation link ----
{
  const [x, y, s] = ["5", "6", "7"].map((n) => `${n.repeat(8)}-0000-0000-0000-000000000000`);
  for (const id of [x, y, s]) {
    raw.prepare("insert into users (id, email) values (?, ?)").run(id, `${id[0]}@v`);
    raw.prepare("insert into profiles (id, display_name) values (?, ?)").run(id, `n${id[0]}`);
  }
  const [owner, visitor, stranger] = [x, y, s].map((id) => dataClient(db, id));
  assert.equal((await owner.rpc("opened_link", { p_owner: x })).data, false);
  assert.equal((await visitor.rpc("opened_link", { p_owner: x })).data, true);
  assert.equal((await visitor.rpc("opened_link", { p_owner: x })).data, false);
  assert.equal((await ok(owner.rpc("possible_friends")))[0].name, "n6");
  assert.equal((await ok(visitor.rpc("possible_friends")))[0].opened_mine, 0);
  assert.equal((await ok(stranger.rpc("possible_friends"))).length, 0);
  await ok(owner.rpc("hide_visit", { p_other: y }));
  assert.equal((await ok(owner.rpc("possible_friends"))).length, 0);
  assert.equal((await ok(visitor.rpc("possible_friends"))).length, 1);
  await ok(visitor.from("friendships").insert({ addressee_id: x }));
  assert.equal((await ok(visitor.rpc("possible_friends"))).length, 0);
  console.log("possible friends rules: ok");
}

// ---- A guest keeps a diary and nothing social ----
{
  const id = "77777777-1111-0000-0000-000000000000";
  raw.prepare("insert into users (id, email) values (?, ?)").run(id, "g@guest.invalid");
  const visitor = dataClient(db, id, true);
  await ok(visitor.from("books").insert({ title: "Mine" }));
  for (const [table, row] of [["clubs", { name: "x" }], ["wishes", { title: "x" }], ["friendships", { addressee_id: A }], ["feedback", { body: "x" }]]) await no(visitor.from(table).insert(row));
  await no(visitor.rpc("opened_link", { p_owner: A }));
  console.log("guest rules: ok");
}

// A guest signing in to an account that already exists takes their books, notes and marks along.
{
  const [G, OLD] = [crypto.randomUUID(), crypto.randomUUID()];
  raw.prepare("insert into users (id, email, meta) values (?, ?, '{\"guest\":true}')").run(G, "takeover-1@guest.invalid");
  raw.prepare("insert into users (id, google_id, email) values (?, 'sub-1', 'old@x')").run(OLD);
  const g = dataClient(db, G);
  const added = await ok(g.from("books").insert({ title: "Guest book" }).select("id").single());
  await ok(g.from("notes").insert({ book_id: added.id, body: "mine" }));
  await ok(g.from("reading_log").insert({ book_id: added.id, day: "2026-12-26", pos: 24.65, total: 100, unit: "percent" }));
  const user = await signedUp(db, { sub: "sub-1", email: "old@x" }, G);
  const after = dataClient(db, user.id);
  assert.equal((await ok(after.from("books").select("title").eq("id", added.id).single())).title, "Guest book");
  assert.equal(await size(after.from("notes").select("*").eq("book_id", added.id)), 1);
  assert.equal((await ok(after.from("reading_log").select("pos").eq("book_id", added.id).single())).pos, 24.65);
  assert.equal(raw.prepare("select count(*) n from users where id = ?").get(G).n, 0);
  // Somebody who is not a guest is never emptied this way.
  const other = crypto.randomUUID();
  raw.prepare("insert into users (id, email) values (?, 'other@x')").run(other);
  await signedUp(db, { sub: "sub-1", email: "old@x" }, other);
  assert.equal(raw.prepare("select count(*) n from users where id = ?").get(other).n, 1);
  assert.deepEqual(raw.prepare("pragma foreign_key_check").all(), []);
  console.log("guest takeover: ok");
}

// ---- A hidden book and a blocked reader ----
{
  const [x, y] = ["8", "9"].map((n) => `${n.repeat(8)}-0000-0000-0000-000000000000`);
  for (const id of [x, y]) {
    raw.prepare("insert into users (id, email) values (?, ?)").run(id, `${id[0]}@z`);
    raw.prepare("insert into profiles (id, display_name) values (?, ?)").run(id, `n${id[0]}`);
  }
  const [me, them] = [x, y].map((id) => dataClient(db, id));
  const today = new Date().toISOString().slice(0, 10);
  await ok(me.from("sharing").insert({ counts: true, ratings: true, shelf: "all" }));
  await ok(me.from("friendships").insert({ addressee_id: y }));
  await ok(them.from("friendships").update({ accepted: true }).eq("requester_id", x));
  const b = await ok(me.from("books").insert({ title: "Quiet", isbn: "9799999999990", status: "finished", rating: 5, finished_on: today }).select("id").single());
  await ok(me.from("reviews").insert({ book_id: b.id, title: "Quiet", body: "shh" }));
  const shown = async () => ({
    shelf: (await them.rpc("shelf_of", { reader: x })).data?.books.length ?? null,
    count: (await ok(them.rpc("reading_counts"))).find((r) => r.user_id === x)?.this_year ?? null,
    review: await size(them.from("reviews").select("*")),
    barcode: (await ok(them.rpc("known_isbn", { p_isbn: "9799999999990" }))).length,
  });
  assert.deepEqual(await shown(), { shelf: 1, count: 1, review: 1, barcode: 1 });
  await ok(me.from("books").update({ hidden: true }).eq("id", b.id));
  assert.deepEqual(await shown(), { shelf: 0, count: 0, review: 0, barcode: 0 });
  assert.equal((await ok(me.rpc("shelf_of", { reader: x }))).books.length, 1);
  assert.equal((await ok(me.from("books").select("hidden").eq("id", b.id).single())).hidden, true);
  await ok(me.from("books").update({ hidden: false }).eq("id", b.id));

  const club = await ok(me.from("clubs").insert({ name: "Two" }).select("id").single());
  const { invite_code } = await ok(me.from("clubs").select("invite_code").eq("id", club.id).single());
  await ok(them.rpc("join_club", { code: invite_code }));
  await ok(them.from("club_posts").insert({ club_id: club.id, body: "rude", is_spoiler: false }));
  await ok(me.from("offers").insert({ book_id: b.id, kind: "give", title: "Quiet", name: "x", lang: "pl", country: "PL", everyone: true }));
  await ok(them.from("offer_requests").insert({ book_id: b.id, name: "y" }));
  await ok(me.rpc("block_reader", { p_other: y }));
  assert.equal(await size(me.from("club_posts").select("*")), 0);
  assert.equal(await size(them.from("club_posts").select("*")), 1);
  assert.equal(await size(me.from("friendships").select("*")), 0);
  assert.equal(await size(them.from("offers").select("*")), 0);
  assert.equal(await size(me.from("offer_requests").select("*")), 0);
  await no(them.from("offer_requests").insert({ book_id: b.id, name: "y" }));
  await no(them.from("friendships").insert({ addressee_id: x }));
  await no(me.from("friendships").insert({ addressee_id: y }));
  assert.equal(await shelf(them, x), null);
  assert.equal((await them.rpc("opened_link", { p_owner: x })).data, false);
  assert.throws(() => them.from("blocks"));
  assert.deepEqual(await ok(me.rpc("blocked_readers")), [{ id: y, name: "n9" }]);
  assert.equal((await ok(me.rpc("export_my_data"))).blocked.length, 1);
  await ok(them.rpc("unblock_reader", { p_other: y }));
  assert.equal((await ok(me.rpc("blocked_readers"))).length, 1);
  await ok(me.rpc("unblock_reader", { p_other: y }));
  assert.equal(await size(me.from("club_posts").select("*")), 1);
  await ok(me.rpc("block_reader", { p_other: y }));
  await ok(them.rpc("delete_my_account"));
  assert.equal(raw.prepare("select count(*) n from blocks").get().n, 0);
  console.log("hidden books and blocking: ok");
}

// ---- Answers to a friend's finished book ----
{
  const [x, y, z] = ["aa", "bb", "cc"].map((n) => `${n.repeat(4)}-1111-0000-0000-000000000000`);
  for (const [i, id] of [x, y, z].entries()) raw.prepare("insert into users (id, email) values (?, ?)").run(id, `${i}@r`);
  const [owner, friend, stranger] = [x, y, z].map((id) => dataClient(db, id));
  await ok(owner.from("friendships").insert({ addressee_id: y }));
  await ok(friend.from("friendships").update({ accepted: true }).eq("requester_id", x));
  await ok(owner.from("sharing").insert({ shelf: "all" }));
  const b = await ok(owner.from("books").insert({ title: "Done", status: "finished" }).select("id").single());
  const say = (who, from, more = {}) => who.from("reactions").upsert({ book_id: b.id, from_id: from, mark: "bravo", ...more }, { onConflict: "book_id,from_id" });
  await no(say(stranger, z));
  await no(say(owner, x));
  await no(say(friend, z));
  await ok(say(friend, y));
  await ok(say(friend, y, { body: "great" }));
  await no(say(friend, y, { mark: "x" }));
  assert.equal((await ok(owner.from("reactions").select("*")))[0].body, "great");
  assert.equal(await size(stranger.from("reactions").select("*")), 0);
  assert.equal((await ok(friend.rpc("export_my_data"))).reactions.length, 1);
  await ok(stranger.from("reactions").delete().eq("book_id", b.id));
  assert.equal(await size(friend.from("reactions").select("*")), 1);
  await ok(owner.from("reactions").delete().eq("book_id", b.id));
  assert.equal(await size(friend.from("reactions").select("*")), 0);
  await ok(owner.from("books").update({ hidden: true }).eq("id", b.id));
  await no(say(friend, y));
  await ok(owner.from("books").update({ hidden: false }).eq("id", b.id));
  await ok(owner.from("sharing").upsert({ shelf: "private" }, { onConflict: "user_id" }));
  await no(say(friend, y));
  await ok(owner.from("sharing").upsert({ shelf: "friends" }, { onConflict: "user_id" }));
  await ok(say(friend, y));
  await ok(owner.rpc("block_reader", { p_other: y }));
  assert.equal(raw.prepare("select count(*) n from reactions").get().n, 0);
  await ok(owner.rpc("unblock_reader", { p_other: y }));
  await no(say(friend, y));
  await ok(owner.from("friendships").insert({ addressee_id: y }));
  await ok(friend.from("friendships").update({ accepted: true }).eq("requester_id", x));
  await ok(say(friend, y));
  await ok(owner.rpc("delete_my_account"));
  assert.equal(raw.prepare("select count(*) n from reactions").get().n, 0);
  console.log("reactions: ok");
}

// Each notification switch: on, the receiver's phone is listed; off, it is not, and the other switches change nothing.
{
  const [D, E] = ["d", "e"].map((x) => `${x.repeat(8)}-0000-0000-0000-000000000000`);
  for (const id of [D, E]) raw.prepare("insert into users (id, email, meta) values (?, ?, ?)").run(id, `${id[0]}@x`, '{"bb_profile":{"country":"PL"}}');
  const [d, e] = [D, E].map((id) => dataClient(db, id));
  for (const [who, name] of [[d, "d"], [e, "e"]]) await ok(who.rpc("save_push", { p_endpoint: `https://fcm.googleapis.com/${name}`, p_p256dh: "k", p_auth: "s", p_locale: "ru" }));
  const offered = await ok(d.from("books").insert({ title: "Switch" }).select("id").single());
  await ok(d.from("offers").insert({ book_id: offered.id, kind: "give", title: "Switch", name: "d", lang: "pl", country: "PL", everyone: true }));
  await ok(e.from("books").insert({ title: "Switch", status: "planned" }));
  await ok(e.from("offer_requests").insert({ book_id: offered.id, name: "e" }));
  await ok(e.rpc("opened_link", { p_owner: D }));
  await ok(d.from("friendships").insert({ addressee_id: E }));
  await ok(e.from("friendships").update({ accepted: true }).eq("requester_id", D));
  await ok(d.from("sharing").upsert({ user_id: D, shelf: "friends" }, { onConflict: "user_id" }));
  const read = await ok(d.from("books").insert({ title: "Done", status: "finished", finished_on: "2026-12-01" }).select("id").single());
  await ok(e.from("reactions").upsert({ book_id: read.id, from_id: E, mark: "love" }, { onConflict: "book_id,from_id" }));
  const cases = {
    swap: [D, () => e.rpc("push_targets_chat", { p_book: offered.id, p_from: E })],
    wanted: [E, () => d.rpc("push_targets_wanted", { p_book: offered.id })],
    reactions: [D, () => e.rpc("push_targets_reaction", { p_book: read.id })],
    friends: [D, () => e.rpc("push_targets_link", { p_owner: D })],
  };
  for (const [kind, [receiver, targets]] of Object.entries(cases)) {
    const set = (off) => raw.prepare("update users set meta = ? where id = ?").run(JSON.stringify({ bb_profile: { country: "PL" }, bb_quiet: off }), receiver);
    set([]);
    assert.equal((await ok(targets())).length, 1, `${kind} on`);
    set([kind]);
    assert.equal((await ok(targets())).length, 0, `${kind} off`);
    set(Object.keys(cases).filter((k) => k !== kind));
    assert.equal((await ok(targets())).length, 1, `${kind}, others off`);
    set([]);
  }
  console.log("notification switches: ok");
}

// Readers with a similar taste: nobody until they say yes; titles only, never hidden books, never blocked people.
{
  const [F, G, H] = ["f", "g", "h"].map((x) => `${x.repeat(8)}-1111-4111-a111-000000000000`);
  const about = JSON.stringify({ bb_profile: { country: "PL" } });
  for (const [id, name] of [[F, "eff"], [G, "gee"], [H, "aitch"]]) {
    raw.prepare("insert into users (id, email, meta) values (?, ?, ?)").run(id, `${name}@x`, about);
    raw.prepare("insert into profiles (id, display_name, locale) values (?, ?, 'en')").run(id, name);
  }
  const [f, g] = [F, G].map((id) => dataClient(db, id));
  await ok(f.from("books").insert({ title: "Мандрівка", author: "Автор", status: "finished" }));
  await ok(g.from("books").insert([{ title: "Мандрівка", author: "Автор", status: "finished", rating: 5, hidden: false }, { title: "Other", author: "Writer", status: "finished", rating: 4, hidden: false }, { title: "Secret", status: "finished", hidden: true }, { title: "Later", status: "planned", hidden: false }]));
  const seen = async () => ok(f.rpc("similar_readers"));
  assert.deepEqual(await seen(), [], "not asked");
  await ok(g.from("sharing").upsert({ similar: false }, { onConflict: "user_id" }));
  assert.deepEqual(await seen(), [], "said no");
  await ok(g.from("sharing").upsert({ similar: true }, { onConflict: "user_id" }));
  assert.deepEqual(await seen(), [{ id: G, name: "gee", shared: 1, books: [{ title: "Other", author: "Writer", cover: null }] }]);
  assert.equal((await ok(g.rpc("similar_readers"))).length, 0, "F said nothing, so G does not see F");
  assert.ok((await dataClient(db, F, true).rpc("similar_readers")).error, "guests are kept out");
  raw.prepare("update users set meta = '{}' where id = ?").run(G);
  assert.deepEqual(await seen(), [], "no nickname chosen");
  raw.prepare("update users set meta = ? where id = ?").run(about, G);
  await ok(f.rpc("block_reader", { p_other: G }));
  assert.deepEqual(await seen(), [], "blocked");
  console.log("similar readers: ok");
}

// Whatever a reader adds, the reader can put right; nobody else can.
{
  const [K, L] = ["k", "l"].map((x) => `${x.charCodeAt(0).toString(16).repeat(4)}-2222-4222-a222-000000000000`);
  for (const id of [K, L]) raw.prepare("insert into users (id, email) values (?, ?)").run(id, `${id}@x`);
  const [k, l] = [K, L].map((id) => dataClient(db, id));
  const bk = await ok(k.from("books").insert({ title: "Old", author: "Old" }).select("id").single());
  const note = await ok(k.from("notes").insert({ book_id: bk.id, body: "old" }).select("id").single());
  const wishRow = await ok(k.from("wishes").insert({ title: "old" }).select("id").single());
  const club = await ok(k.from("clubs").insert({ name: "old" }).select("id").single());
  const post = await ok(k.from("club_posts").insert({ club_id: club.id, body: "old" }).select("id").single());
  for (const who of [l, k]) {
    const word = who === k ? "new" : "hijack";
    await who.from("books").update({ title: word, author: word }).eq("id", bk.id);
    await who.from("notes").update({ body: word }).eq("id", note.id);
    await who.from("wishes").update({ title: word }).eq("id", wishRow.id);
    await who.from("clubs").update({ name: word }).eq("id", club.id);
    await who.from("club_posts").update({ body: word }).eq("id", post.id);
    const want = who === k ? "new" : "old";
    for (const [table, column, id] of [["books", "title", bk.id], ["notes", "body", note.id], ["wishes", "title", wishRow.id], ["clubs", "name", club.id], ["club_posts", "body", post.id]])
      assert.equal((await ok(k.from(table).select(column).eq("id", id).single()))[column].toLowerCase(), want === "old" ? "old" : "new", `${table} after ${word}`);
  }
  console.log("put right: ok");
}
