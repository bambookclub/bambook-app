import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const value = String((await request.formData()).get("locale"));
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  return NextResponse.redirect(new URL(`/${isLocale(value) ? value : defaultLocale}`, request.url), 303);
}
