import type { NextConfig } from "next";

const home = "https://bambookclub.com";
// Addresses the app used before its own domain. Old links and QR codes lead home.
const oldHosts = ["www.bambookclub.com", "bambookclub.bambookclub-app.workers.dev"];

const config: NextConfig = {
  poweredByHeader: false,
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
      { key: "Strict-Transport-Security", value: "max-age=31536000" },
      // The camera is used here for barcodes and cover photos; nothing else is ever asked for.
      { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=(), usb=()" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
    ] }];
  },
};
export default config;
