import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new Response("Unauthorized", { status: 401 });
  const { data, error } = await supabase.rpc("export_my_data");
  if (error) return new Response("Export failed", { status: 500 });
  const sign_in = { email: auth.user.email, created_at: auth.user.created_at, profile_and_google: auth.user.user_metadata };
  return new Response(JSON.stringify({ sign_in, ...data }, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="bambook-data.json"',
      "Cache-Control": "no-store",
    },
  });
}
