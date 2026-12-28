import { isLocale } from "@/lib/i18n";
import { readable } from "@/lib/report";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new Response("Unauthorized", { status: 401 });
  const { data, error } = await supabase.rpc("export_my_data");
  if (error) return new Response("Export failed", { status: 500 });
  const sign_in = { email: auth.user.email, created_at: auth.user.created_at, profile_and_google: auth.user.user_metadata };
  // A page to read on any computer, or the complete file for moving elsewhere (GDPR: machine-readable).
  const read = new URL(request.url).searchParams.get("read") ?? "";
  const page = isLocale(read);
  return new Response(page ? readable(read, { sign_in, ...data }) : JSON.stringify({ sign_in, ...data }, null, 2), {
    headers: {
      "Content-Type": `${page ? "text/html" : "application/json"}; charset=utf-8`,
      "Content-Disposition": `attachment; filename="bambook-data.${page ? "html" : "json"}"`,
      "Cache-Control": "no-store",
    },
  });
}
