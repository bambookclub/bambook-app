import type { NextConfig } from "next";

const home = "https://bambookclub.com";
// Addresses the app used before its own domain. Old links and QR codes lead home.
const oldHosts = ["www.bambookclub.com", "bambookclub.bambookclub-app.workers.dev"];

const config: NextConfig = {
  async redirects() {
    const to = `${home}/:path*`;
    // The copy still deployed on Vercel sends everyone home.
    if (process.env.VERCEL) return [{ source: "/:path*", destination: to, permanent: false }];
    return oldHosts.map((host) => ({ source: "/:path*", has: [{ type: "host" as const, value: host }], destination: to, permanent: false }));
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
    ] }];
  },
};
export default config;
