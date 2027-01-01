import { cleanRow } from "../clean.ts";
import { named, sameAuthor } from "../same.ts";
// The data layer over Cloudflare D1. D1 has no row level security, so WHO MAY SEE OR CHANGE A ROW IS
// DECIDED HERE AND ONLY HERE. It answers the same calls the app made to Supabase ({ data, error }),
// and repeats the rules of supabase/migrations. No imports: tests/d1-rules.test.mjs runs this file as it is.

export type Statement = { bind: (...v: unknown[]) => Statement; all: () => Promise<{ results: Record<string, unknown>[] }> };
/** `batch` runs all the statements or none of them. */
export type Database = { prepare: (sql: string) => Statement; batch?: (statements: Statement[]) => Promise<unknown> };
type Row = Record<string, unknown>;
type Sql = { sql: string; args: unknown[] };
export type Result = { data: any; error: { message: string } | null; count?: number | null };

const sql = (text: string, ...args: unknown[]): Sql => ({ sql: text, args });
const run = async (db: Database, q: Sql) => (await db.prepare(q.sql).bind(...q.args).all()).results;

// ---- Who is connected to whom ----
const friends = (me: string, column: string) =>
  sql(`exists (select 1 from friendships f where f.accepted = 1 and ((f.requester_id = ? and f.addressee_id = ${column}) or (f.addressee_id = ? and f.requester_id = ${column})))`, me, me);
const member = (me: string, column: string) => sql(`exists (select 1 from club_members me where me.club_id = ${column} and me.user_id = ?)`, me);
const owns = (me: string, column: string) => sql(`exists (select 1 from clubs c where c.id = ${column} and c.owner_id = ?)`, me);
// Either of the two blocked the other.
const blocked = (me: string, column: string) => sql(`exists (select 1 from blocks x where (x.user_id = ? and x.blocked_id = ${column}) or (x.blocked_id = ? and x.user_id = ${column}))`, me, me);
const unblocked = (me: string, column: string) => { const b = blocked(me, column); return sql(`not ${b.sql}`, ...b.args); };
const blockedPair = (a: string, b: unknown) => sql("exists (select 1 from blocks where (user_id = ? and blocked_id = ?) or (user_id = ? and blocked_id = ?))", a, b, b, a);
// The receiver has not switched this kind of notification off.
const wants = (column: string, kind: "swap" | "wanted" | "reactions" | "friends") => `not exists (select 1 from users q, json_each(q.meta, '$.bb_quiet') j where q.id = ${column} and j.value = '${kind}')`;
const offerOwner = (me: string, column: string) => sql(`exists (select 1 from offers o where o.book_id = ${column} and o.user_id = ?)`, me);
const either = (...parts: Sql[]): Sql => sql(`(${parts.map((p) => p.sql).join(" or ")})`, ...parts.flatMap((p) => p.args));
const both = (...parts: Sql[]): Sql => sql(`(${parts.map((p) => p.sql).join(" and ")})`, ...parts.flatMap((p) => p.args));
const mine = (column: string) => (me: string) => sql(`${column} = ?`, me);
const offerVisible = (me: string, t: string) => either(sql(`${t}.user_id = ?`, me), both(either(sql(`${t}.everyone = 1`), friends(me, `${t}.user_id`)), unblocked(me, `${t}.user_id`)));

type Check = (db: Database, me: string, row: Row) => Promise<boolean>;
type Table = {
  columns: string[];
  key: string[];
  booleans?: string[];
  /** Filled with the signed-in reader on insert; any other value is refused. */
  owner?: string;
  read?: (me: string) => Sql;
  insert?: { columns: string[]; check?: Check };
  update?: { columns: string[]; where: (me: string) => Sql };
  remove?: (me: string) => Sql;
};

const holds = async (db: Database, q: Sql) => (await run(db, sql(`select 1 as ok where ${q.sql}`, ...q.args))).length > 0;
const list = (v: string) => v.split(" ");
const own = (columns: string, key: string, extra: Partial<Table> = {}): Table => {
  const all = list(columns), keys = list(key);
  return {
    columns: all, key: keys, owner: "user_id",
    read: mine("user_id"),
    insert: { columns: all },
    update: { columns: all.filter((c) => c !== "user_id" && !keys.includes(c)), where: mine("user_id") },
    remove: mine("user_id"),
    ...extra,
  };
};

const tables: Record<string, Table> = {
  profiles: {
    columns: list("id display_name locale avatar created_at"), key: ["id"], owner: "id",
    read: (me) => either(
      sql("profiles.id = ?", me),
      friends(me, "profiles.id"),
      sql("exists (select 1 from club_members a join club_members b on a.club_id = b.club_id where a.user_id = ? and b.user_id = profiles.id)", me),
      sql("exists (select 1 from friendships r where r.addressee_id = ? and r.requester_id = profiles.id)", me),
    ),
    insert: { columns: list("id display_name locale avatar") },
    update: { columns: list("display_name locale avatar"), where: mine("id") },
    remove: mine("id"),
  },
  books: own("id user_id title author isbn legal_url cover genre status rating started_on finished_on created_at hidden minutes pages", "id", { booleans: ["hidden"] }),
  // The database refuses a note, photo or review on somebody else's book (book_id and user_id together).
  notes: own("id user_id book_id kind body created_at", "id"),
  book_photos: own("book_id user_id data updated_at", "book_id"),
  reading_log: own("book_id user_id day pos total unit fresh created_at", "book_id day", { booleans: ["fresh"] }),
  sharing: own("user_id counts ratings shelf similar", "user_id", { booleans: list("counts ratings") }),
  reviews: own("book_id user_id title author body created_at", "book_id", { read: (me) => either(sql("reviews.user_id = ?", me), both(friends(me, "reviews.user_id"), sql("not exists (select 1 from books h where h.id = reviews.book_id and h.hidden = 1)"))) }),
  offers: own("book_id user_id kind price title author cover name lang country city everyone condition note reserved created_at", "book_id", {
    booleans: list("everyone reserved"),
    read: (me) => offerVisible(me, "offers"),
  }),
  // Only a friend who can see the finished book answers it; the owner and the writer alone read it.
  reactions: {
    columns: list("book_id from_id mark body created_at"), key: list("book_id from_id"), owner: "from_id",
    read: (me) => either(sql("reactions.from_id = ?", me), sql("exists (select 1 from books b where b.id = reactions.book_id and b.user_id = ?)", me)),
    insert: {
      columns: list("book_id from_id mark body"),
      check: (db, me, row) => {
        const f = friends(me, "b.user_id");
        return holds(db, sql(`exists (select 1 from books b join sharing s on s.user_id = b.user_id and s.shelf <> 'private'
          where b.id = ? and b.user_id <> ? and b.status = 'finished' and b.hidden = 0 and ${f.sql})`, row.book_id, me, ...f.args));
      },
    },
    update: {
      columns: ["mark", "body"],
      where: (me) => { const f = friends(me, "b.user_id"); return both(sql("reactions.from_id = ?", me), sql(`exists (select 1 from books b where b.id = reactions.book_id and ${f.sql})`, ...f.args)); },
    },
    remove: (me) => either(sql("reactions.from_id = ?", me), sql("exists (select 1 from books b where b.id = reactions.book_id and b.user_id = ?)", me)),
  },
  friendships: {
    columns: list("requester_id addressee_id accepted kind created_at"), key: list("requester_id addressee_id"), owner: "requester_id", booleans: ["accepted"],
    read: (me) => either(sql("requester_id = ?", me), sql("addressee_id = ?", me)),
    // Nobody accepts their own invitation.
    insert: { columns: list("requester_id addressee_id kind accepted"), check: async (db, me, row) => !row.accepted && !(await holds(db, blockedPair(me, row.addressee_id))) },
    update: { columns: ["accepted"], where: mine("addressee_id") },
    remove: (me) => either(sql("requester_id = ?", me), sql("addressee_id = ?", me)),
  },
  recommendations: {
    columns: list("id from_id to_id title author message created_at"), key: ["id"], owner: "from_id",
    read: (me) => either(sql("from_id = ?", me), sql("to_id = ?", me)),
    insert: { columns: list("from_id to_id title author message"), check: (db, me, row) => areFriends(db, me, row.to_id) },
    remove: (me) => either(sql("from_id = ?", me), sql("to_id = ?", me)),
  },
  clubs: {
    columns: list("id owner_id name invite_code book meet_at created_at"), key: ["id"], owner: "owner_id",
    read: (me) => either(sql("clubs.owner_id = ?", me), member(me, "clubs.id")),
    insert: { columns: list("owner_id name") },
    update: { columns: list("name book meet_at"), where: mine("owner_id") },
    remove: mine("owner_id"),
  },
  // Joining goes through join_club only.
  club_members: {
    columns: list("club_id user_id progress joined_at"), key: list("club_id user_id"),
    read: (me) => member(me, "club_members.club_id"),
    update: { columns: ["progress"], where: mine("user_id") },
    remove: (me) => either(sql("club_members.user_id = ?", me), owns(me, "club_members.club_id")),
  },
  club_posts: {
    columns: list("id club_id user_id body is_spoiler created_at at"), key: ["id"], owner: "user_id", booleans: ["is_spoiler"],
    read: (me) => either(sql("club_posts.user_id = ?", me), both(member(me, "club_posts.club_id"), unblocked(me, "club_posts.user_id"))),
    insert: { columns: list("club_id user_id body is_spoiler at"), check: (db, me, row) => holds(db, sql("exists (select 1 from club_members where club_id = ? and user_id = ?)", row.club_id, me)) },
    // Only the writer changes the words: the owner of the club may remove them, not rewrite them.
    update: { columns: ["body"], where: mine("user_id") },
    remove: (me) => either(sql("club_posts.user_id = ?", me), owns(me, "club_posts.club_id")),
  },
  offer_requests: {
    columns: list("book_id from_id name accepted created_at"), key: list("book_id from_id"), owner: "from_id", booleans: ["accepted"],
    read: (me) => either(sql("offer_requests.from_id = ?", me), offerOwner(me, "offer_requests.book_id")),
    insert: {
      columns: list("book_id from_id name accepted"),
      // Only a visible offer of somebody else, not reserved.
      check: async (db, me, row) => {
        const visible = offerVisible(me, "o");
        return !row.accepted && holds(db, sql(`exists (select 1 from offers o where o.book_id = ? and o.user_id <> ? and o.reserved = 0 and ${visible.sql})`, row.book_id, me, ...visible.args));
      },
    },
    update: { columns: ["accepted"], where: (me) => offerOwner(me, "offer_requests.book_id") },
    remove: (me) => either(sql("offer_requests.from_id = ?", me), offerOwner(me, "offer_requests.book_id")),
  },
  // The contact opens only to the person whose request the owner accepted.
  offer_contacts: own("book_id user_id contact", "book_id", {
    read: (me) => either(sql("offer_contacts.user_id = ?", me), sql("exists (select 1 from offer_requests r where r.book_id = offer_contacts.book_id and r.from_id = ? and r.accepted = 1)", me)),
    insert: { columns: list("book_id user_id contact"), check: (db, me, row) => holds(db, sql("exists (select 1 from offers where book_id = ? and user_id = ?)", row.book_id, me)) },
  }),
  offer_photos: own("book_id user_id data", "book_id", {
    read: (me) => { const v = offerVisible(me, "o"); return sql(`exists (select 1 from offers o where o.book_id = offer_photos.book_id and ${v.sql})`, ...v.args); },
    insert: { columns: list("book_id user_id data"), check: (db, me, row) => holds(db, sql("exists (select 1 from offers where book_id = ? and user_id = ?)", row.book_id, me)) },
  }),
  // A talk about one request: the asker and the owner only, nobody writes in another's name.
  offer_messages: {
    columns: list("id book_id from_id author_id body created_at"), key: ["id"], owner: "author_id",
    read: (me) => both(
      sql("exists (select 1 from offer_requests r where r.book_id = offer_messages.book_id and r.from_id = offer_messages.from_id)"),
      either(sql("offer_messages.from_id = ?", me), offerOwner(me, "offer_messages.book_id")),
    ),
    insert: {
      columns: list("book_id from_id author_id body"),
      check: (db, me, row) => holds(db, both(
        sql("exists (select 1 from offer_requests where book_id = ? and from_id = ?)", row.book_id, row.from_id),
        either(sql("? = ?", row.from_id, me), sql("exists (select 1 from offers where book_id = ? and user_id = ?)", row.book_id, me)),
      )),
    },
  },
  wishes: own("id user_id title author note created_at", "id", {
    read: (me) => either(sql("wishes.user_id = ?", me), friends(me, "wishes.user_id")),
    update: { columns: list("title author note"), where: mine("user_id") },
  }),
  // "I will give it": friends of the wishlist's owner see it, the owner never does.
  gifts: {
    columns: list("wish_id giver_id created_at"), key: ["wish_id"], owner: "giver_id",
    read: (me) => {
      const f = friends(me, "w.user_id");
      return sql(`exists (select 1 from wishes w where w.id = gifts.wish_id and w.user_id <> ? and ${f.sql})`, me, ...f.args);
    },
    insert: {
      columns: list("wish_id giver_id"),
      check: (db, me, row) => {
        const f = friends(me, "w.user_id");
        return holds(db, sql(`exists (select 1 from wishes w where w.id = ? and w.user_id <> ? and ${f.sql})`, row.wish_id, me, ...f.args));
      },
    },
    remove: mine("giver_id"),
  },
  // Written by the server only (noteHurt); its reader sees it and can put the message away.
  page_errors: { columns: list("user_id page at fixed_at"), key: ["user_id"], read: mine("user_id"), remove: mine("user_id") },
  // Written by save_push only.
  push_subscriptions: { columns: list("endpoint user_id p256dh auth locale created_at"), key: ["endpoint"], read: mine("user_id"), remove: mine("user_id") },
  // The date is set by the database, so the daily limit cannot be dodged.
  feedback: { columns: list("id user_id body locale created_at"), key: ["id"], owner: "user_id", read: mine("user_id"), insert: { columns: list("user_id body locale") } },
};

const value = (v: unknown) => (typeof v === "boolean" ? Number(v) : v === undefined ? null : v);

class Query implements PromiseLike<Result> {
  private db: Database; private me: string | null; private name: string; private table: Table;
  private action: "select" | "insert" | "update" | "upsert" | "delete" = "select";
  private rows: Row[] = [];
  private columns: string | null = null;
  private filters: Sql[] = [];
  private orders: string[] = [];
  private max = 0;
  private one: "single" | "maybe" | null = null;
  private counting = false; private head = false;
  private conflict: string[] = []; private ignore = false;

  private readOnly: boolean;

  constructor(db: Database, me: string | null, name: string, readOnly = false) {
    this.readOnly = readOnly;
    this.db = db; this.me = me; this.name = name;
    if (!Object.hasOwn(tables, name)) throw new Error(`unknown table ${name}`);
    this.table = tables[name];
  }

  private column(c: string) {
    if (!this.table.columns.includes(c)) throw new Error(`unknown column ${this.name}.${c}`);
    return `${this.name}.${c}`;
  }
  private where(text: string, ...args: unknown[]) { this.filters.push(sql(text, ...args.map(value))); return this; }

  select(columns = "*", options?: { count?: "exact"; head?: boolean }) {
    this.columns = columns; this.counting = Boolean(options?.count); this.head = Boolean(options?.head); return this;
  }
  insert(rows: Row | Row[]) { this.action = "insert"; this.rows = [rows].flat(); return this; }
  update(row: Row) { this.action = "update"; this.rows = [row]; return this; }
  upsert(row: Row, options: { onConflict?: string; ignoreDuplicates?: boolean } = {}) {
    this.action = "upsert"; this.rows = [row];
    this.conflict = options.onConflict ? options.onConflict.split(",").map((c) => c.trim()) : this.table.key;
    this.ignore = Boolean(options.ignoreDuplicates); return this;
  }
  delete() { this.action = "delete"; return this; }
  eq(c: string, v: unknown) { return this.where(`${this.column(c)} = ?`, v); }
  neq(c: string, v: unknown) { return this.where(`${this.column(c)} <> ?`, v); }
  gte(c: string, v: unknown) { return this.where(`${this.column(c)} >= ?`, v); }
  lte(c: string, v: unknown) { return this.where(`${this.column(c)} <= ?`, v); }
  // One bound value however long the list: D1 allows 100.
  in(c: string, v: unknown[]) { return this.where(`${this.column(c)} in (select value from json_each(?))`, JSON.stringify(v)); }
  is(c: string, v: null) { if (v !== null) throw new Error("is: null only"); return this.where(`${this.column(c)} is null`); }
  not(c: string, op: "is", v: null) { if (op !== "is" || v !== null) throw new Error("not: is null only"); return this.where(`${this.column(c)} is not null`); }
  /** Only the form the app uses: and(a.eq.X,b.eq.Y),and(...). */
  or(text: string) {
    const groups = [...text.matchAll(/and\(([^()]*)\)/g)].map((m) => both(...m[1].split(",").map((p) => {
      const [c, op, ...rest] = p.split(".");
      if (op !== "eq") throw new Error("or: eq only");
      return sql(`${this.column(c)} = ?`, rest.join("."));
    })));
    if (!groups.length) throw new Error("or: unsupported");
    this.filters.push(either(...groups)); return this;
  }
  order(c: string, options: { ascending?: boolean; nullsFirst?: boolean } = {}) {
    const up = options.ascending !== false;
    const column = this.column(c);
    this.orders.push(`${column} is null ${options.nullsFirst ?? !up ? "desc" : "asc"}`, `${column} ${up ? "asc" : "desc"}`); return this;
  }
  limit(n: number) { this.max = Math.max(0, Math.floor(n)); return this; }
  single() { this.one = "single"; return this; }
  maybeSingle() { this.one = "maybe"; return this; }

  then<A = Result, B = never>(done?: ((r: Result) => A | PromiseLike<A>) | null, failed?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return this.execute().catch((e): Result => ({ data: null, error: { message: String(e) } })).then(done, failed);
  }

  private wanted() {
    if (!this.columns || this.columns.trim() === "*") return this.table.columns;
    return this.columns.split(",").map((c) => { this.column(c.trim()); return c.trim(); });
  }
  private out(rows: Row[]) {
    const wanted = this.wanted();
    return rows.map((r) => Object.fromEntries(wanted.map((c) => [c, this.table.booleans?.includes(c) && r[c] !== null ? Boolean(r[c]) : r[c]])));
  }
  private shape(rows: Row[] | null): Result {
    if (rows === null) return { data: null, error: null };
    if (this.one) {
      if (rows.length > 1 || (this.one === "single" && !rows.length)) return { data: null, error: { message: "expected one row" } };
      return { data: rows[0] ?? null, error: null };
    }
    return { data: rows, error: null };
  }
  /** The reader's filters, and the rule saying which rows they may touch at all. */
  private clause(rule: Sql) {
    const all = [rule, ...this.filters];
    return sql(` where ${all.map((f) => f.sql).join(" and ")}`, ...all.flatMap((f) => f.args));
  }

  private async execute(): Promise<Result> {
    const me = this.me;
    if (!me) throw new Error("not signed in");
    if (this.readOnly && this.action !== "select") throw new Error("not allowed");
    const t = this.table;
    if (this.action === "select") {
      if (!t.read) throw new Error("not allowed");
      const where = this.clause(t.read(me));
      if (this.counting && this.head) {
        const [{ n }] = await run(this.db, sql(`select count(*) as n from ${this.name}${where.sql}`, ...where.args));
        return { data: null, error: null, count: Number(n) };
      }
      const order = this.orders.length ? ` order by ${this.orders.join(", ")}` : "";
      const limit = this.max ? ` limit ${this.max}` : "";
      return this.shape(this.out(await run(this.db, sql(`select ${this.name}.* from ${this.name}${where.sql}${order}${limit}`, ...where.args))));
    }
    if (this.action === "delete") {
      if (!t.remove) throw new Error("not allowed");
      const where = this.clause(t.remove(me));
      await run(this.db, sql(`delete from ${this.name}${where.sql} returning 1 as ok`, ...where.args));
      return { data: null, error: null };
    }
    if (this.action === "update") return this.change(me, this.rows[0]);
    if (this.action === "upsert") {
      const row = this.fill(me, this.rows[0]);
      if (this.conflict.every((c) => row[c] != null)) {
        const same = sql(this.conflict.map((c) => `${this.column(c)} = ?`).join(" and "), ...this.conflict.map((c) => value(row[c])));
        if ((await run(this.db, sql(`select 1 as ok from ${this.name} where ${same.sql}`, ...same.args))).length) {
          if (this.ignore) return { data: null, error: null };
          if (!t.update) throw new Error("not allowed");
          // Another person's row: refused, not silently kept.
          const rule = t.update.where(me);
          if (!(await run(this.db, sql(`select 1 as ok from ${this.name} where ${same.sql} and ${rule.sql}`, ...same.args, ...rule.args))).length) throw new Error("not allowed");
          this.filters.push(same);
          const changes = Object.fromEntries(Object.entries(this.rows[0]).filter(([c]) => t.update!.columns.includes(c)));
          return Object.keys(changes).length ? this.change(me, changes) : { data: null, error: null };
        }
      }
    }
    return this.add(me);
  }

  private fill(me: string, row: Row): Row {
    const owner = this.table.owner;
    if (!owner) return row;
    if (row[owner] != null && row[owner] !== me) throw new Error("not allowed");
    return { ...row, [owner]: me };
  }

  private async change(me: string, sent: Row): Promise<Result> {
    const row = cleanRow(this.name, sent);
    const rule = this.table.update;
    if (!rule) throw new Error("not allowed");
    const keys = Object.keys(row).filter((c) => row[c] !== undefined);
    if (keys.some((c) => !rule.columns.includes(c))) throw new Error("column not allowed");
    const where = this.clause(rule.where(me));
    const done = await run(this.db, sql(`update ${this.name} set ${keys.map((c) => `${c} = ?`).join(", ")}${where.sql} returning *`, ...keys.map((c) => value(row[c])), ...where.args));
    return this.shape(this.columns ? this.out(done) : null);
  }

  private async add(me: string): Promise<Result> {
    const rule = this.table.insert;
    if (!rule) throw new Error("not allowed");
    // What others will read goes through the word filter, whichever page sent it.
    const rows = this.rows.map((r) => cleanRow(this.name, this.fill(me, r)));
    const keys = [...new Set(rows.flatMap((r) => Object.keys(r).filter((c) => r[c] !== undefined)))];
    if (keys.some((c) => !rule.columns.includes(c))) throw new Error("column not allowed");
    for (const row of rows) if (rule.check && !(await rule.check(this.db, me, row))) throw new Error("not allowed");
    if (!rows.length) return this.shape(this.columns ? [] : null);
    // One statement for any number of rows: a free Worker may make only 50 queries.
    const picked = keys.map((c) => `json_extract(value, '$.${c}')`).join(", ");
    const data = JSON.stringify(rows.map((r) => Object.fromEntries(keys.map((c) => [c, value(r[c])]))));
    const done = await run(this.db, sql(`insert into ${this.name} (${keys.join(", ")}) select ${picked} from json_each(?) returning *`, data));
    return this.shape(this.columns ? this.out(done) : null);
  }
}

// ---- What were database functions ----
const today = () => new Date().toISOString().slice(0, 10);
const same = (s: unknown) => String(s ?? "").trim().toLowerCase();
const areFriends = (db: Database, a: string, b: unknown) =>
  holds(db, sql("exists (select 1 from friendships where accepted = 1 and ((requester_id = ? and addressee_id = ?) or (requester_id = ? and addressee_id = ?)))", a, b, b, a));
const plain = (table: string, rows: Row[]) => rows.map((r) => ({ ...r, ...Object.fromEntries((tables[table].booleans ?? []).map((c) => [c, Boolean(r[c])])) }));

type Call = (db: Database, me: string, args: Record<string, string>) => Promise<unknown>;
const calls: Record<string, Call> = {
  async join_club(db, me, { code }) {
    const [club] = await run(db, sql("select id from clubs where invite_code = ?", code));
    if (!club) throw new Error("invalid invite code");
    await run(db, sql("insert into club_members (club_id, user_id) values (?, ?) on conflict do nothing", club.id, me));
    return club.id;
  },
  // Numbers only, never titles: me, and friends who switched it on.
  async reading_counts(db, me) {
    const f = friends(me, "p.id");
    return run(db, sql(`select p.id as user_id,
        count(case when b.finished_on >= ? then 1 end) as this_month,
        count(case when b.finished_on >= ? then 1 end) as this_year
      from profiles p left join books b on b.user_id = p.id and b.status = 'finished' and (b.hidden = 0 or b.user_id = ?)
      where p.id = ? or (${f.sql} and exists (select 1 from sharing s where s.user_id = p.id and s.counts = 1))
      group by p.id`, `${today().slice(0, 7)}-01`, `${today().slice(0, 4)}-01-01`, me, me, ...f.args));
  },
  // A book appears only when at least three people who agreed have rated it. Grouped here: SQLite cannot lower-case Cyrillic.
  async top_books(db) {
    const rows = await run(db, sql("select b.title, b.author, b.rating, b.user_id from books b join sharing s on s.user_id = b.user_id and s.ratings = 1 where b.rating is not null and b.hidden = 0"));
    const groups = new Map<string, { title: string; author: string | null; sum: number; n: number; readers: Set<unknown> }>();
    for (const r of rows) {
      const key = `${same(r.title)}|${same(r.author)}`;
      const g = groups.get(key) ?? { title: String(r.title), author: (r.author as string | null) ?? null, sum: 0, n: 0, readers: new Set() };
      g.sum += Number(r.rating); g.n++; g.readers.add(r.user_id);
      groups.set(key, g);
    }
    return [...groups.values()].filter((g) => g.readers.size >= 3)
      .map((g) => ({ title: g.title, author: g.author, average: Math.round((g.sum / g.n) * 100) / 100, votes: g.readers.size }))
      .sort((a, b) => b.average - a.average || b.votes - a.votes).slice(0, 100);
  },
  // Name, photo and finished books, only if the owner's choice lets the caller see them. Never notes.
  async shelf_of(db, me, { reader }) {
    const [p] = await run(db, sql("select p.display_name, p.avatar, s.shelf from profiles p join sharing s on s.user_id = p.id where p.id = ?", reader));
    if (!p || !(p.shelf === "all" || (p.shelf === "friends" && (await areFriends(db, me, reader))))) return null;
    if (await holds(db, blockedPair(me, reader))) return null;
    const books = await run(db, sql("select id, title, author, cover, rating, finished_on from books where user_id = ? and status = 'finished' and (hidden = 0 or user_id = ?) order by finished_on is null, finished_on desc, title", reader, me));
    return { name: p.display_name, avatar: p.avatar, books };
  },
  // Readers behind a six-digit code (see readerCode). Two can share one, so all of them are returned.
  async find_code(db, me, { p_code }) {
    if (!/^[0-9]{6}$/.test(p_code)) return [];
    const number = Array.from({ length: 8 }, (_, i) => `(instr('0123456789abcdef', substr(u.id, ${i + 1}, 1)) - 1) * ${16 ** (7 - i)}`).join(" + ");
    const not = unblocked(me, "u.id");
    return run(db, sql(`select u.id, p.display_name as name, p.avatar from users u join profiles p on p.id = u.id
      where (${number}) % 1000000 = ? and u.id <> ? and json_extract(u.meta, '$.guest') is not 1 and ${not.sql} limit 5`, Number(p_code), me, ...not.args));
  },
  // Readers who answered yes and finished a book the caller has too. Nickname, titles, authors and covers
  // only: no ratings, dates, photos or notes, and never a book its owner hid.
  async similar_readers(db, me) {
    const mine = await run(db, sql("select title, author, status from books where user_id = ?", me));
    const has = new Map<string, Row[]>();
    for (const b of mine) has.set(named(String(b.title)), [...(has.get(named(String(b.title))) ?? []), b]);
    const held = (b: Row) => (has.get(named(String(b.title))) ?? []).find((m) => sameAuthor(m as never, b as never));
    const not = unblocked(me, "s.user_id");
    // Only people who chose a nickname themselves (the profile form), never a name taken from Google.
    const rows = await run(db, sql(`select p.id, p.display_name as name, b.title, b.author, b.cover
      from sharing s join users u on u.id = s.user_id join profiles p on p.id = s.user_id
      join books b on b.user_id = s.user_id and b.status = 'finished' and b.hidden = 0
      where s.similar = 1 and s.user_id <> ? and json_extract(u.meta, '$.guest') is not 1 and json_extract(u.meta, '$.bb_profile') is not null and ${not.sql}
      order by b.rating is null, b.rating desc, b.finished_on desc`, me, ...not.args));
    const readers = new Map<unknown, { id: unknown; name: unknown; shared: number; books: Row[] }>();
    for (const r of rows) {
      const g = readers.get(r.id) ?? { id: r.id, name: r.name, shared: 0, books: [] };
      const m = held(r);
      // Shared means read by both; a book only on the caller's wishlist shelf is not offered again either.
      if (m) { if (m.status === "finished") g.shared++; }
      else if (g.books.length < 12) g.books.push({ title: r.title, author: r.author, cover: r.cover });
      readers.set(r.id, g);
    }
    return [...readers.values()].filter((g) => g.shared > 0).sort((a, b) => b.shared - a.shared).slice(0, 20);
  },
  async friend_levels(db, me) {
    const f = friends(me, "b.user_id");
    const recent = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
    return run(db, sql(`with ranked as (
        select b.user_id, b.finished_on, row_number() over (partition by b.user_id order by b.finished_on) as n
        from books b join sharing s on s.user_id = b.user_id and s.counts = 1
        where b.status = 'finished' and b.hidden = 0 and b.finished_on >= ? and ${f.sql})
      select r.user_id, p.display_name as name, max(r.n) as books
      from ranked r join profiles p on p.id = r.user_id
      where r.n in (1, 5, 12, 50) and r.finished_on > ?
      group by r.user_id`, `${today().slice(0, 4)}-01-01`, ...f.args, recent));
  },
  // A phone belongs to whoever switched notifications on in it last. Known push services only.
  async save_push(db, me, a) {
    const host = new URL(a.p_endpoint);
    if (host.protocol !== "https:" || !/^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)$/.test(host.host)) throw new Error("unknown push service");
    await run(db, sql(`insert into push_subscriptions (endpoint, user_id, p256dh, auth, locale) values (?, ?, ?, ?, ?)
      on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, locale = excluded.locale`, a.p_endpoint, me, a.p_p256dh, a.p_auth, a.p_locale));
    return null;
  },
  // What other readers called the book with this barcode, for catalogues that do not know it. Title and
  // author only, never whose it is; guests' typing is not passed on.
  async known_isbn(db, me, { p_isbn }) {
    if (!/^97[89]\d{10}$/.test(p_isbn)) return [];
    return run(db, sql(`select b.title, b.author from books b join users u on u.id = b.user_id
      where b.isbn = ? and b.hidden = 0 and b.user_id <> ? and json_extract(u.meta, '$.guest') is not 1
      group by b.title, b.author order by count(*) desc, max(b.created_at) desc limit 1`, p_isbn, me));
  },
  // Books readers typed in by hand, so others find them by the name on the cover. Title and author only,
  // never whose; nothing hidden, nothing from guests.
  async typed_books(db, me) {
    return run(db, sql(`select b.title, b.author from books b join users u on u.id = b.user_id
      where b.legal_url is null and b.hidden = 0 and b.user_id <> ? and trim(coalesce(b.author, '')) <> ''
        and json_extract(u.meta, '$.guest') is not 1
      group by b.title, b.author order by max(b.created_at) desc limit 5000`, me));
  },
  // The other side of a talk. Nothing for anyone who is not one of its two people.
  async push_targets_chat(db, me, { p_book, p_from }) {
    return run(db, sql(`select s.endpoint, s.p256dh, s.auth, s.locale from offer_requests r
      join offers o on o.book_id = r.book_id
      join push_subscriptions s on s.user_id = case when ?1 = r.from_id then o.user_id else r.from_id end
      where r.book_id = ?2 and r.from_id = ?3 and ?1 in (r.from_id, o.user_id) and ${wants("s.user_id", "swap")}`, me, p_book, p_from));
  },
  // Readers in the same country who want to read the offered book and may see the offer. No names or ids.
  async push_targets_wanted(db, me, { p_book }) {
    const [o] = await run(db, sql("select user_id, title, country, everyone from offers where book_id = ? and user_id = ?", p_book, me));
    if (!o) return [];
    const f = friends(me, "s.user_id");
    const rows = await run(db, sql(`select s.endpoint, s.p256dh, s.auth, s.locale, b.title from push_subscriptions s
      join users u on u.id = s.user_id join books b on b.user_id = s.user_id and b.status = 'planned'
      where s.user_id <> ? and ${wants("s.user_id", "wanted")} and not exists (select 1 from blocks x where (x.user_id = s.user_id and x.blocked_id = ?) or (x.blocked_id = s.user_id and x.user_id = ?)) and json_extract(u.meta, '$.bb_profile.country') = ? and (? = 1 or ${f.sql})`, me, me, me, o.country, o.everyone, ...f.args));
    const found = new Map(rows.filter((r) => same(r.title) === same(o.title)).map((r) => [r.endpoint, { endpoint: r.endpoint, p256dh: r.p256dh, auth: r.auth, locale: r.locale }]));
    return [...found.values()].slice(0, 200);
  },
  // The invitation link was opened by a signed-in reader. True only the first time, and never between
  // people who are already connected.
  async opened_link(db, me, { p_owner }) {
    const added = await run(db, sql(`insert into link_visits (owner_id, visitor_id)
      select u.id, ?1 from users u where u.id = ?2 and u.id <> ?1 and json_extract(u.meta, '$.guest') is not 1
      and not exists (select 1 from friendships f where (f.requester_id = ?1 and f.addressee_id = u.id) or (f.requester_id = u.id and f.addressee_id = ?1))
      and not exists (select 1 from blocks x where (x.user_id = ?1 and x.blocked_id = u.id) or (x.user_id = u.id and x.blocked_id = ?1))
      on conflict do nothing returning 1 as ok`, me, p_owner));
    return added.length > 0;
  },
  // Nickname and photo only, and only until either side sends a request or this side hides the card.
  async possible_friends(db, me) {
    return run(db, sql(`select p.id as other, p.display_name as name, p.avatar, max(v.owner_id = ?1) as opened_mine
      from link_visits v join profiles p on p.id = case when v.owner_id = ?1 then v.visitor_id else v.owner_id end
      where ((v.owner_id = ?1 and v.owner_hidden = 0) or (v.visitor_id = ?1 and v.visitor_hidden = 0))
      and not exists (select 1 from friendships f where (f.requester_id = ?1 and f.addressee_id = p.id) or (f.requester_id = p.id and f.addressee_id = ?1))
      and not exists (select 1 from blocks x where (x.user_id = ?1 and x.blocked_id = p.id) or (x.user_id = p.id and x.blocked_id = ?1))
      group by p.id order by max(v.created_at) desc limit 50`, me));
  },
  // Blocking also ends what already connects the two: friendship, recommendations, requests for books.
  async block_reader(db, me, { p_other }) {
    if (p_other === me) throw new Error("not allowed");
    await run(db, sql("insert into blocks (user_id, blocked_id) select ?, id from users where id = ? on conflict do nothing", me, p_other));
    await run(db, sql("delete from friendships where (requester_id = ?1 and addressee_id = ?2) or (requester_id = ?2 and addressee_id = ?1)", me, p_other));
    await run(db, sql(`delete from reactions where (from_id = ?2 and book_id in (select id from books where user_id = ?1))
      or (from_id = ?1 and book_id in (select id from books where user_id = ?2))`, me, p_other));
    await run(db, sql("delete from recommendations where (from_id = ?1 and to_id = ?2) or (from_id = ?2 and to_id = ?1)", me, p_other));
    await run(db, sql(`delete from offer_requests where (from_id = ?2 and book_id in (select book_id from offers where user_id = ?1))
      or (from_id = ?1 and book_id in (select book_id from offers where user_id = ?2))`, me, p_other));
    return null;
  },
  async unblock_reader(db, me, { p_other }) {
    await run(db, sql("delete from blocks where user_id = ? and blocked_id = ?", me, p_other));
    return null;
  },
  async blocked_readers(db, me) {
    return run(db, sql("select x.blocked_id as id, coalesce(p.display_name, '—') as name from blocks x left join profiles p on p.id = x.blocked_id where x.user_id = ? order by x.created_at desc", me));
  },
  async hide_visit(db, me, { p_other }) {
    await run(db, sql("update link_visits set owner_hidden = 1 where owner_id = ? and visitor_id = ?", me, p_other));
    await run(db, sql("update link_visits set visitor_hidden = 1 where visitor_id = ? and owner_id = ?", me, p_other));
    return null;
  },
  // The book owner's phones, only for someone whose answer is really there.
  async push_targets_reaction(db, me, { p_book }) {
    return run(db, sql(`select s.endpoint, s.p256dh, s.auth, s.locale from reactions r join books b on b.id = r.book_id
      join push_subscriptions s on s.user_id = b.user_id where r.book_id = ? and r.from_id = ? and ${wants("s.user_id", "reactions")}`, p_book, me));
  },
  // A friend's phones, only when a recommendation from me really waits for them.
  async push_targets_recommend(db, me, { p_to }) {
    return run(db, sql(`select s.endpoint, s.p256dh, s.auth, s.locale from recommendations r
      join push_subscriptions s on s.user_id = r.to_id where r.from_id = ? and r.to_id = ? and ${wants("s.user_id", "friends")} group by s.endpoint`, me, p_to));
  },
  // The owner's phones, only for someone who really opened the owner's link.
  async push_targets_link(db, me, { p_owner }) {
    return run(db, sql(`select s.endpoint, s.p256dh, s.auth, s.locale from link_visits v
      join push_subscriptions s on s.user_id = v.owner_id where v.owner_id = ? and v.visitor_id = ? and ${wants("s.user_id", "friends")}`, p_owner, me));
  },
  async export_my_data(db, me) {
    const of = async (table: string, where: string, ...args: unknown[]) => plain(table, await run(db, sql(`select * from ${table} where ${where}`, ...args)));
    return {
      profile: (await of("profiles", "id = ?", me))[0] ?? null,
      books: await of("books", "user_id = ?", me),
      notes: await of("notes", "user_id = ?", me),
      friendships: await of("friendships", "requester_id = ? or addressee_id = ?", me, me),
      recommendations: await of("recommendations", "from_id = ? or to_id = ?", me, me),
      clubs_owned: await of("clubs", "owner_id = ?", me),
      memberships: await of("club_members", "user_id = ?", me),
      posts: await of("club_posts", "user_id = ?", me),
      sharing: (await of("sharing", "user_id = ?", me))[0] ?? null,
      reviews: await of("reviews", "user_id = ?", me),
      blocked: await run(db, sql("select blocked_id, created_at from blocks where user_id = ?", me)),
      cover_photos: await of("book_photos", "user_id = ?", me),
      reading_log: await of("reading_log", "user_id = ?", me),
      offers: await of("offers", "user_id = ?", me),
      wishes: await of("wishes", "user_id = ?", me),
      reactions: await of("reactions", "from_id = ?", me),
      gifts: await of("gifts", "giver_id = ?", me),
      link_visits: await run(db, sql("select owner_id, visitor_id, created_at from link_visits where owner_id = ? or visitor_id = ?", me, me)),
      offer_contacts: await of("offer_contacts", "user_id = ?", me),
      offer_requests: await of("offer_requests", "from_id = ?", me),
      offer_photos: await of("offer_photos", "user_id = ?", me),
      offer_messages: await of("offer_messages", "author_id = ?", me),
      push_subscriptions: await of("push_subscriptions", "user_id = ?", me),
      feedback: await of("feedback", "user_id = ?", me),
      page_errors: await of("page_errors", "user_id = ?", me),
    };
  },
  // Everything else goes with the person (cascades).
  async delete_my_account(db, me) {
    await run(db, sql("delete from users where id = ?", me));
    return null;
  },
};

// A guest keeps a private diary: nothing other readers could see or receive.
const closedToGuests = ["friendships", "recommendations", "clubs", "club_members", "club_posts", "sharing", "reviews", "offers", "offer_requests", "offer_contacts", "offer_photos", "offer_messages", "wishes", "gifts", "feedback", "reactions"];
const closedCalls = ["join_club", "opened_link", "block_reader", "similar_readers", "find_code"];

/** The owner's phones, for the server's own alarm. Not an rpc: no page or reader can ask for this. */
export async function ownerDevices(db: Database, emails: string[]) {
  const rows = await run(db, sql(`select s.endpoint, s.p256dh, s.auth from push_subscriptions s join users u on u.id = s.user_id
    where u.google_id is not null and lower(u.email) in (${emails.map(() => "?").join(",")})`, ...emails));
  return rows as { endpoint: string; p256dh: string; auth: string }[];
}

/** Server only: remembers that a signed-in reader (never a guest) met a broken page. */
export async function noteHurt(db: Database, userId: string, page: string) {
  await run(db, sql(`insert into page_errors (user_id, page) select id, ? from users where id = ? and json_extract(meta, '$.guest') is not 1
    on conflict (user_id) do update set page = excluded.page, at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), fixed_at = null`, page.slice(0, 200), userId));
}

/** Server only, for the owner's page: how many are waiting to hear that it is put right. */
export async function waiting(db: Database) {
  const [row] = await run(db, sql("select count(*) as n from page_errors where fixed_at is null"));
  return Number(row.n);
}

/** Server only, the owner's "fixed" button: marks everyone waiting and returns their phones. */
export async function markFixed(db: Database) {
  const phones = await run(db, sql(`select s.endpoint, s.p256dh, s.auth, s.locale from push_subscriptions s
    join page_errors e on e.user_id = s.user_id where e.fixed_at is null`));
  await run(db, sql("update page_errors set fixed_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') where fixed_at is null"));
  return phones as { endpoint: string; p256dh: string; auth: string; locale: string }[];
}

export function dataClient(db: Database, me: string | null, guest = false) {
  return {
    from: (table: string) => new Query(db, me, table, guest && closedToGuests.includes(table)),
    async rpc(name: string, args: Record<string, string> = {}): Promise<Result> {
      try {
        if (!me || !Object.hasOwn(calls, name) || (guest && closedCalls.includes(name))) throw new Error("not allowed");
        return { data: await calls[name](db, me, args), error: null };
      } catch (e) {
        return { data: null, error: { message: String(e) } };
      }
    },
  };
}
