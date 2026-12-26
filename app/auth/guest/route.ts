import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { currentUser, startGuest } from "@/lib/d1/auth";
import { d1 } from "@/lib/d1/client";
import { guest } from "@/lib/guest";
import { allowed } from "@/lib/limit";
import { defaultLocale, isLocale } from "@/lib/i18n";

export async function POST(request: NextRequest) {
  const value = String((await request.formData()).get("locale"));
  const locale = isLocale(value) ? value : defaultLocale;
  const back = (path: string) => NextResponse.redirect(new URL(path, request.url), 303);
  const db = d1();
  // Only our own pages may create a guest.
  if (!db || request.headers.get("origin") !== new URL(request.url).origin) return back(`/${locale}`);
  const store = await cookies();
  if (!(await allowed("GUESTS", request.headers.get("cf-connecting-ip") ?? "local"))) return back(`/${locale}?auth=error`);
  if (!(await currentUser(db, store)) && !(await startGuest(db, store, guest[locale].name, locale))) return back(`/${locale}?auth=error`);
  return back(`/${locale}/profile?next=${encodeURIComponent(`/${locale}/books`)}`);
}
