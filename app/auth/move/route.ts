// Owner's one-time button that copies the data into D1. It disappears once the site runs on D1.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createClient as createAdmin } from "@supabase/supabase-js";
import { isOwner } from "@/lib/admin";
import { d1 } from "@/lib/d1/client";
import { moveAll, type OldUser, type Target } from "@/lib/d1/move";
import { createClient, supabaseUrl } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const missing = () => new Response("Not found", { status: 404 });
const page = (body: string) => new Response(
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Перенос</title><body style="font:16px system-ui;padding:24px">${body}`,
  { headers: { "content-type": "text/html; charset=utf-8" } },
);

async function ready() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (d1() || !key || !supabaseUrl) return null;
  const supabase = await createClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!user || !isOwner(user)) return null;
  let db: Target | undefined;
  try {
    db = (getCloudflareContext().env as unknown as { DB?: Target }).DB;
  } catch {
    return null;
  }
  return db ? { db, admin: createAdmin(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } }) } : null;
}

export async function GET() {
  if (!(await ready())) return missing();
  return page(`<p>Копия всех данных в новую базу Cloudflare. Старая база не меняется.</p><form method="post"><button style="font:inherit;padding:12px 20px">Скопировать</button></form>`);
}

export async function POST(request: Request) {
  // Only the form on this page may start it.
  if (request.headers.get("origin") !== new URL(request.url).origin) return missing();
  const go = await ready();
  if (!go) return missing();
  const { db, admin } = go;
  const users: OldUser[] = [];
  for (let n = 1; ; n++) {
    const { data, error } = await admin.auth.admin.listUsers({ page: n, perPage: 1000 });
    if (error) return page("<p>Не получилось прочитать список читателей.</p>");
    users.push(...data.users);
    if (data.users.length < 1000) break;
  }
  try {
    const counts = await moveAll(db, users, async (table) => {
      const rows: Record<string, unknown>[] = [];
      for (;;) {
        const { data, error } = await admin.from(table).select("*").range(rows.length, rows.length + 999);
        if (error) throw new Error(`${table}: ${error.message}`);
        rows.push(...data);
        if (data.length < 1000) return rows;
      }
    });
    const same = counts.every((c) => c.old === c.new);
    return page(`<p><strong>${same ? "Готово, все совпадает." : "Числа не совпали."}</strong></p><pre>${counts.map((c) => `${c.table}: ${c.old} → ${c.new}`).join("\n")}</pre>`);
  } catch (e) {
    console.error("move", String(e));
    const text = String(e).replace(/[<>&]/g, " ").slice(0, 300);
    return page(`<p>Не получилось, новая база не изменена.</p><pre>${text}</pre>`);
  }
}
