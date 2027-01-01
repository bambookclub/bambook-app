import { after, NextResponse, type NextRequest } from "next/server";
import { alarm } from "@/lib/alarm";
import { flow } from "@/lib/d1/auth";
import { d1 } from "@/lib/d1/client";
import { defaultLocale, isLocale } from "@/lib/i18n";
import { safeNext } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const db = d1();
  // Google returns to the bare address, so on D1 the language waits in the sign-in cookie.
  const value = (db ? flow(request.cookies, request.nextUrl.searchParams.get("state"))?.locale : request.nextUrl.searchParams.get("locale")) ?? "";
  const locale = isLocale(value) ? value : defaultLocale;
  const fail = NextResponse.redirect(new URL(`/${locale}?auth=error`, request.url));
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return fail;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(db ? request.url : code);
  if (error || !data.user) {
    // A stale or made-up link is no fault of ours; anything else stops readers from getting in.
    if (error?.message !== "sign-in was not started here") after(alarm);
    return fail;
  }

  // First sign-in creates the profile; later sign-ins leave the user's own edits alone.
  const name = String(data.user.user_metadata?.full_name ?? "").trim().slice(0, 60) || "Reader";
  const { error: profileError } = await supabase
    .from("profiles")
    .upsert({ id: data.user.id, display_name: name, locale }, { onConflict: "id", ignoreDuplicates: true });
  if (profileError) {
    console.error("profile upsert failed", profileError.code);
    after(alarm);
  }

  const saved = request.cookies.get("bb_next")?.value ?? "";
  const response = NextResponse.redirect(new URL(saved && safeNext(saved, locale) === saved ? saved : `/${locale}`, request.url));
  response.cookies.delete({ name: "bb_next", path: "/auth" });
  return response;
}
