import type { NextConfig } from "next";

const config: NextConfig = {
  // The app lives on Cloudflare. Old links and QR codes on Vercel lead there.
  async redirects() {
    return process.env.VERCEL ? [{ source: "/:path*", destination: "https://bambookclub.bambookclub-app.workers.dev/:path*", permanent: false }] : [];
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
