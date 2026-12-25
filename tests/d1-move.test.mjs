// The move from the old database: everything arrives, in the same shape, and may be repeated.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { moveAll } from "../lib/d1/move.ts";

const raw = new DatabaseSync(":memory:");
raw.exec(readFileSync("d1/migrations/0001_init.sql", "utf8"));
raw.exec("pragma foreign_keys = on");
const statement = (text, args = []) => ({ bind: (...v) => statement(text, v), all: async () => ({ results: raw.prepare(text).all(...args).map((r) => ({ ...r })) }) });
const db = {
  prepare: (text) => statement(text),
  batch: async (list) => {
    raw.exec("begin");
    try { for (const s of list) await s.all(); raw.exec("commit"); } catch (e) { raw.exec("rollback"); throw e; }
  },
};

const A = "a".repeat(8) + "-0000-4000-a000-000000000000";
const when = "2026-12-24T10:00:00.123456+00:00";
const users = [{ id: A, email: "A@x.com", created_at: when, user_metadata: { bb_goal: 5 }, identities: [{ provider: "google", identity_data: { sub: "g-1" } }] }];
const big = "data:image/jpeg;base64," + "A".repeat(80000);
const books = Array.from({ length: 30 }, (_, i) => ({ id: "b" + i, user_id: A, title: "Книга " + i, author: null, status: "finished", rating: 4.5, created_at: when }));
const old = {
  books,
  book_photos: books.map((b) => ({ book_id: b.id, user_id: A, data: big, updated_at: when })),
  clubs: [{ id: "c1", owner_id: A, name: "Club", invite_code: "i1", book: "X", meet_at: "2027-01-05T18:00:00", created_at: when }],
  club_members: [{ club_id: "c1", user_id: A, progress: 40, joined_at: when }],
  sharing: [{ user_id: A, counts: true, ratings: false, shelf: "friends" }],
};
const run = () => moveAll(db, users, async (t) => old[t] ?? []);
for (let again = 0; again < 2; again++) for (const c of await run()) assert.equal(c.new, c.old, c.table);
const one = (sql) => ({ ...raw.prepare(sql).get() });
assert.deepEqual(one("select google_id, email from users"), { google_id: "g-1", email: "a@x.com" });
assert.equal(one("select created_at from books limit 1").created_at, "2026-12-24T10:00:00.123Z");
assert.equal(one("select meet_at from clubs").meet_at, "2027-01-05T18:00:00");
assert.equal(one("select progress from club_members").progress, 40);
assert.equal(one("select counts from sharing").counts, 1);
// A bad row leaves what was there untouched.
old.books = [...books, { id: "bad", user_id: A, title: "", status: "finished", created_at: when }];
await assert.rejects(run());
assert.equal(one("select count(*) as n from books").n, 30);
console.log("D1 move checks passed");
