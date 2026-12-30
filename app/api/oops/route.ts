import { after } from "next/server";
import { alarm } from "@/lib/alarm";
import { allowed } from "@/lib/limit";

/** A page that broke in a reader's browser says so here. Text of the fault and the kind of page only: no names, no ids. */
export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403 });
  if (!(await allowed("WRITES", `oops:${request.headers.get("cf-connecting-ip") ?? ""}`))) return new Response(null, { status: 429 });
  const raw = (await request.text()).slice(0, 1000);
  const clean = raw.replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, ":id").replace(/[^\s"'<>]+@[^\s"'<>]+/g, ":email").replace(/[\r\n]+/g, " ");
  console.error(`page-error ${clean}`);
  after(alarm);
  return new Response(null, { status: 204 });
}
