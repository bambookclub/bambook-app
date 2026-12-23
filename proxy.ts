import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n";

// Redirect "/" to the visitor's language.
export function proxy(request: NextRequest) {
  const preferred = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => part.split(";")[0].trim().slice(0, 2).toLowerCase())
    .find(isLocale);
  return NextResponse.redirect(new URL(`/${preferred ?? defaultLocale}`, request.url));
}

export const config = { matcher: "/" };
