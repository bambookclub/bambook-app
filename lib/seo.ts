import { locales, type Locale } from "./i18n";

export const site = "https://bambookclub.com";
/** Pages anyone may open without signing in; search engines are told about these. */
export const publicPaths = ["", "/about", "/rules", "/privacy"];

/** The page's own address and its twins in the other languages. */
export const alternates = (locale: Locale, path = "") => ({
  canonical: `${site}/${locale}${path}`,
  languages: { ...Object.fromEntries(locales.map((l) => [l, `${site}/${l}${path}`])), "x-default": path ? `${site}/en${path}` : `${site}/` },
});
