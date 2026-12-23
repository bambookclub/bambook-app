import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const value = String((await request.formData()).get("locale"));
  const locale = isLocale(value) ? value : defaultLocale;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: new URL(`/auth/callback?locale=${locale}`, request.url).toString() },
  });
  return NextResponse.redirect(error || !data.url ? new URL(`/${locale}?auth=error`, request.url) : data.url, 303);
}
