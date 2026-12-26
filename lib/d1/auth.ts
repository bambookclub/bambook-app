// Sign-in without Supabase: Google's own OAuth (with PKCE) and a session cookie. Only a hash of the
// cookie is stored. The secret lives in the host's dashboard as GOOGLE_CLIENT_SECRET.
import type { Database } from "./data";

export type Store = {
  get: (name: string) => { value: string } | undefined;
  set: (name: string, value: string, options: Record<string, unknown>) => unknown;
};
export type Account = { id: string; email: string; created_at: string; user_metadata: Record<string, unknown>; app_metadata: { provider: string } };

const SESSION = "bb_session", FLOW = "bb_oauth", DAYS = 60;
const run = async (db: Database, sql: string, ...args: unknown[]) => (await db.prepare(sql).bind(...args).all()).results;
const b64 = (bytes: ArrayBuffer | Uint8Array) => Buffer.from(bytes as Uint8Array).toString("base64url");
const random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const hash = async (text: string) => b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
const cookie = (maxAge: number, path = "/") => ({ httpOnly: true, secure: true, sameSite: "lax", path, maxAge });
const account = (r: Record<string, unknown>): Account => ({
  id: String(r.id), email: String(r.email), created_at: String(r.created_at),
  user_metadata: JSON.parse(String(r.meta)), app_metadata: { provider: JSON.parse(String(r.meta)).guest ? "guest" : "google" },
});

export const googleReady = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export async function currentUser(db: Database, store: Store): Promise<Account | null> {
  const token = store.get(SESSION)?.value;
  if (!token) return null;
  const [row] = await run(db, "select u.* from sessions s join users u on u.id = s.user_id where s.token_hash = ? and s.expires_at > ?", await hash(token), new Date().toISOString());
  return row ? account(row) : null;
}

export async function updateMeta(db: Database, id: string, data: Record<string, unknown>) {
  const [row] = await run(db, "select meta from users where id = ?", id);
  if (!row) throw new Error("no such user");
  await run(db, "update users set meta = ? where id = ?", JSON.stringify({ ...JSON.parse(String(row.meta)), ...data }), id);
}

export async function signOut(db: Database, store: Store) {
  const token = store.get(SESSION)?.value;
  if (token) await run(db, "delete from sessions where token_hash = ?", await hash(token));
  store.set(SESSION, "", cookie(0));
}

/** The address of Google's sign-in page. `back` is our callback with ?locale=. */
export async function startGoogle(store: Store, back: string) {
  const url = new URL(back);
  const state = random(), verifier = random();
  store.set(FLOW, `${state}.${verifier}.${url.searchParams.get("locale") ?? ""}`, cookie(600, "/auth"));
  const google = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  google.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: `${url.origin}${url.pathname}`, response_type: "code",
    scope: "openid email profile", state, code_challenge: await hash(verifier), code_challenge_method: "S256",
  }).toString();
  return google.toString();
}

/** What the callback was asked for, only if it belongs to the sign-in this browser started. */
export function flow(store: Pick<Store, "get">, state: string | null) {
  const [saved, verifier, locale] = (store.get(FLOW)?.value ?? "").split(".");
  return state && saved === state ? { verifier, locale } : null;
}

type Claims = { sub: string; email: string; email_verified: boolean; name?: string; picture?: string; aud: string; iss: string; exp: number };

export async function finishGoogle(db: Database, store: Store, request: { code: string; state: string | null; redirectUri: string }) {
  const started = flow(store, request.state);
  if (!started) throw new Error("sign-in was not started here");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code: request.code, code_verifier: started.verifier, redirect_uri: request.redirectUri, grant_type: "authorization_code",
      client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  });
  if (!res.ok) throw new Error(`google token ${res.status}`);
  const { id_token } = (await res.json()) as { id_token: string };
  // Received straight from Google over TLS, so its claims need no separate signature check (OpenID Connect 3.1.3.7).
  const claims = JSON.parse(Buffer.from(id_token.split(".")[1], "base64url").toString()) as Claims;
  if (claims.aud !== process.env.GOOGLE_CLIENT_ID || !["https://accounts.google.com", "accounts.google.com"].includes(claims.iss)
    || claims.exp * 1000 < Date.now() || !claims.email_verified) throw new Error("google claims refused");
  const before = await currentUser(db, store);
  const user = await signedUp(db, claims, before?.app_metadata.provider === "guest" ? before.id : undefined);
  await openSession(db, store, user.id, DAYS);
  store.set(FLOW, "", cookie(0, "/auth"));
  return user;
}

async function openSession(db: Database, store: Store, id: string, days: number) {
  const token = random();
  await run(db, "delete from sessions where expires_at < ?", new Date().toISOString());
  await run(db, "insert into sessions (token_hash, user_id, expires_at) values (?, ?, ?)", await hash(token), id, new Date(Date.now() + days * 86400000).toISOString());
  store.set(SESSION, token, cookie(days * 86400));
}

// A browser keeps a cookie for 400 days at most. A guest has no other way back.
const GUEST_DAYS = 400, GUESTS_A_DAY = 200;

/** An account without Google: no email, one browser. False when too many were made today. */
export async function startGuest(db: Database, store: Store, name: string, locale: string) {
  // Guests nobody can return to any more are removed, with everything they had.
  await run(db, "delete from users where google_id is null and json_extract(meta, '$.guest') = 1 and not exists (select 1 from sessions s where s.user_id = users.id and s.expires_at > ?)", new Date().toISOString());
  const [{ n }] = await run(db, "select count(*) as n from users where json_extract(meta, '$.guest') = 1 and created_at > ?", new Date(Date.now() - 86400000).toISOString());
  if (Number(n) >= GUESTS_A_DAY) return false;
  const id = crypto.randomUUID();
  await run(db, "insert into users (id, email, meta) values (?, ?, ?)", id, `${id}@guest.invalid`, JSON.stringify({ guest: true }));
  await run(db, "insert into profiles (id, display_name, locale) values (?, ?, ?)", id, name, locale);
  await openSession(db, store, id, GUEST_DAYS);
  return true;
}

/** What a guest added on this device follows them into the account they already had; the emptied guest goes. */
async function takeOver(db: Database, guestId: string, id: string) {
  const [guest] = await run(db, "select id from users where id = ? and google_id is null and json_extract(meta, '$.guest') = 1", guestId);
  if (!guest) return;
  const q = (sql: string, ...args: unknown[]) => db.prepare(sql).bind(...args);
  await db.batch!([
    // Notes, photos and reading marks point at (book, owner): checked once everything has moved.
    q("pragma defer_foreign_keys = on"),
    ...["books", "notes", "book_photos", "reading_log", "push_subscriptions"].map((t) => q(`update ${t} set user_id = ? where user_id = ?`, id, guestId)),
    q("insert or ignore into link_visits (owner_id, visitor_id, owner_hidden, visitor_hidden, created_at) select ?, visitor_id, owner_hidden, visitor_hidden, created_at from link_visits where owner_id = ? and visitor_id <> ?", id, guestId, id),
    q("insert or ignore into link_visits (owner_id, visitor_id, owner_hidden, visitor_hidden, created_at) select owner_id, ?, owner_hidden, visitor_hidden, created_at from link_visits where visitor_id = ? and owner_id <> ?", id, guestId, id),
    q("delete from users where id = ?", guestId),
  ]);
}

/** Finds the person or creates them. Someone moved over from before is recognised by the verified address once. */
export async function signedUp(db: Database, claims: { sub: string; email: string; name?: string; picture?: string }, guestId?: string) {
  const email = claims.email.toLowerCase();
  let [row] = await run(db, "select * from users where google_id = ?", claims.sub);
  if (!row) [row] = await run(db, "update users set google_id = ? where email = ? and google_id is null returning *", claims.sub, email);
  if (row && guestId && guestId !== row.id) await takeOver(db, guestId, String(row.id));
  // A guest who signs in for the first time keeps their books: the same account gets the Google identity.
  if (!row && guestId) [row] = await run(db, "update users set google_id = ?, email = ?, meta = json_remove(json_set(meta, '$.full_name', ?, '$.avatar_url', ?), '$.guest') where id = ? and google_id is null returning *", claims.sub, email, claims.name ?? "", claims.picture ?? "", guestId);
  if (!row) [row] = await run(db, "insert into users (id, google_id, email, meta) values (?, ?, ?, ?) returning *",
    crypto.randomUUID(), claims.sub, email, JSON.stringify({ full_name: claims.name ?? "", avatar_url: claims.picture ?? "" }));
  return account(row);
}
