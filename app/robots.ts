import type { MetadataRoute } from "next";
import { site } from "@/lib/seo";

/** Every robot, search and AI alike, may read the open pages; sign-in addresses are not pages. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/auth/" }, sitemap: `${site}/sitemap.xml` };
}
