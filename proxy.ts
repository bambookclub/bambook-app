import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n";

const byCountry: Record<string, Locale> = { UA: "uk", PL: "pl", DE: "de", AT: "de", FR: "fr" };

export async function proxy(request: NextRequest) {
  // A link without a language opens in the visitor's own: the phone's language first,
  // then the country (Vercel tells it), then English.
  const { pathname, search } = request.nextUrl;
  if (!isLocale(pathname.split("/")[1])) {
    const preferred = (request.headers.get("accept-language") ?? "")
      .split(",")
      .map((part) => part.split(";")[0].trim().slice(0, 2).toLowerCase())
      .find(isLocale);
    const lang = preferred ?? byCountry[request.headers.get("x-vercel-ip-country") ?? ""] ?? defaultLocale;
    return NextResponse.redirect(new URL(`/${lang}${pathname === "/" ? "" : pathname}${search}`, request.url));
  }

  // Keep the sign-in session fresh.
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}

export const config = { matcher: ["/", "/(r|friend|friends|join)/:path*", "/r", "/(uk|pl|en|ru|de|fr)/:path*"] };
