import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BamBook Club", short_name: "BamBook",
    description: "Private reading diary and book clubs",
    start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: "#2f6b4f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
