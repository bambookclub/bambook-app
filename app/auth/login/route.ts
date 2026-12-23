import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const value = String(form.get("locale"));
  const locale = isLocale(value) ? value : defaultLocale;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: new URL(`/auth/callback?locale=${locale}`, request.url).toString() },
  });
  const response = NextResponse.redirect(error || !data.url ? new URL(`/${locale}?auth=error`, request.url) : data.url, 303);
  // Remembers an invitation link while the person signs in; the callback checks it again.
  response.cookies.set("bb_next", String(form.get("next") ?? ""), { httpOnly: true, secure: true, sameSite: "lax", path: "/auth", maxAge: 600 });
  return response;
}
