// Runs the migration in an in-memory Postgres with a minimal imitation of Supabase auth.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const db = new PGlite();
await db.exec(`
  create role anon; create role authenticated; create role service_role;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
`);
await db.exec(readFileSync("supabase/migrations/0001_init.sql", "utf8"));

const [A, B, C] = ["a", "b", "c"].map((x) => `${x.repeat(8)}-0000-0000-0000-000000000000`);
await db.exec(`insert into auth.users values ('${A}'),('${B}'),('${C}')`);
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

const [club] = await as(A, "insert into clubs (name) values ('Club') returning id, invite_code");
await denied(B, `insert into club_posts (club_id, body) values ('${club.id}', 'x')`);
await denied(B, `insert into club_members values ('${club.id}', '${B}')`);
await as(B, `select join_club('${club.invite_code}')`);
await as(B, `insert into club_posts (club_id, body, is_spoiler) values ('${club.id}', 'end', true)`);
await as(A, `insert into club_posts (club_id, body) values ('${club.id}', 'hi')`);
assert.equal((await as(B, "select * from club_posts")).length, 2);
assert.equal((await as(C, "select * from club_posts")).length, 0);
await db.exec("insert into translation_cache values ('h','en','t')");
await denied(C, "select * from translation_cache");
await denied(C, "insert into translation_cache values ('i','en','t')");

const [{ export_my_data: data }] = await as(B, "select export_my_data()");
assert.equal(data.posts.length, 1);

const count = async (t) => Number((await db.query(`select count(*) n from ${t}`)).rows[0].n);
await as(B, "select delete_my_account()");
assert.equal(await count("club_posts"), 1);
assert.equal(await count("friendships"), 0);
assert.equal(await count("recommendations"), 0);
await as(A, "select delete_my_account()");
for (const t of ["books", "notes", "clubs", "club_members", "club_posts"]) assert.equal(await count(t), 0, t);
console.log("RLS and GDPR cascade checks passed");
