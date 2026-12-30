import { after } from "next/server";
import { alarm, hurt } from "@/lib/alarm";
import { allowed } from "@/lib/limit";
import { createClient } from "@/lib/supabase/server";

/** A page that broke in a reader's browser says so here. Text of the fault and the kind of page only: no names, no ids. */
export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403 });
  if (!(await allowed("WRITES", `oops:${request.headers.get("cf-connecting-ip") ?? ""}`))) return new Response(null, { status: 429 });
  const raw = (await request.text()).slice(0, 1000);
  const clean = raw.replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, ":id").replace(/[^\s"'<>]+@[^\s"'<>]+/g, ":email").replace(/[\r\n]+/g, " ");
  console.error(`page-error ${clean}`);
  after(alarm);
  // A signed-in reader is remembered, so they can be told when it is put right.
  try {
    const { data } = await (await createClient()).auth.getUser();
    let page = "";
    try { page = String(JSON.parse(raw).page ?? ""); } catch {}
    if (data.user) await hurt(data.user.id, page);
  } catch (error) {
    console.error("oops user", String(error));
  }
  return new Response(null, { status: 204 });
}
