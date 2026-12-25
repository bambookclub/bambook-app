// One-time move of everything from the old database into D1. Safe to repeat until the site is switched.
import type { Database, Statement } from "./data";

type Row = Record<string, unknown>;
export type OldUser = { id: string; email?: string; created_at: string; user_metadata?: Row; identities?: { provider: string; id?: string; identity_data?: Row }[] | null };
export type Target = Database & { batch(statements: Statement[]): Promise<unknown> };

// Parents before children.
export const TABLES = ["profiles", "books", "notes", "book_photos", "friendships", "recommendations", "clubs", "club_members", "club_posts", "sharing",
  "reviews", "offers", "offer_requests", "offer_contacts", "offer_photos", "offer_messages", "push_subscriptions", "translation_cache", "feedback"];

// Times are compared as text in D1, so they are all written the same way. Local times (no zone) stay as they are.
const value = (v: unknown) =>
  typeof v === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|\+00:00)$/.test(v) ? new Date(v).toISOString()
    : typeof v === "boolean" ? Number(v) : v;

/** Bulk insert through one bound value, in pieces that stay under D1's size limit. */
function inserts(db: Database, table: string, rows: Row[]) {
  if (!rows.length) return [];
  const columns = Object.keys(rows[0]);
  if (!columns.every((c) => /^[a-z0-9_]+$/.test(c))) throw new Error(`unexpected column in ${table}`);
  const size = new TextEncoder();
  const pieces: string[][] = [[]];
  let bytes = 0;
  for (const row of rows) {
    const text = JSON.stringify(Object.fromEntries(columns.map((c) => [c, value(row[c])])));
    const length = size.encode(text).length + 1;
    if (bytes + length > 900_000 && pieces.at(-1)!.length) { pieces.push([]); bytes = 0; }
    pieces.at(-1)!.push(text);
    bytes += length;
  }
  // A new club adds its owner as a member by itself; the old row carries the real progress.
  const conflict = table === "club_members" ? "on conflict (club_id, user_id) do update set progress = excluded.progress, joined_at = excluded.joined_at" : "";
  return pieces.map((piece) => db.prepare(
    `insert into ${table} (${columns.join(", ")}) select ${columns.map((c) => `json_extract(value, '$.${c}')`).join(", ")} from json_each(?) where true ${conflict}`,
  ).bind(`[${piece.join(",")}]`));
}

/** Empties D1 and fills it again, in one transaction. Returns how many rows each side has. */
export async function moveAll(db: Target, oldUsers: OldUser[], rows: (table: string) => Promise<Row[]>) {
  const users = oldUsers.filter((u) => u.email).map((u) => {
    const google = u.identities?.find((i) => i.provider === "google");
    return {
      id: u.id,
      google_id: String(google?.identity_data?.sub ?? google?.id ?? "") || null,
      email: u.email!.toLowerCase(),
      meta: JSON.stringify(u.user_metadata ?? {}),
      created_at: u.created_at,
    };
  });
  const data: [string, Row[]][] = [["users", users]];
  for (const table of TABLES) data.push([table, await rows(table)]);
  await db.batch([
    db.prepare("delete from users").bind(),
    db.prepare("delete from translation_cache").bind(),
    ...data.flatMap(([table, list]) => inserts(db, table, list)),
  ]);
  // Separate subqueries: D1 allows only a few parts in a union.
  const [counted] = (await db.prepare(`select ${data.map(([t]) => `(select count(*) from ${t}) as ${t}`).join(", ")}`).bind().all()).results;
  return data.map(([table, list]) => ({ table, old: list.length, new: Number(counted[table]) }));
}
