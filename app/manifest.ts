import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", lang: "en", categories: ["books", "education", "lifestyle"],
    name: "BamBookClub", short_name: "BamBookClub",
    description: "Private reading diary and book clubs",
    start_url: "/", display: "standalone", background_color: "#0f1d16", theme_color: "#0f1d16",
    // Long press on the installed icon.
    shortcuts: [{ name: "Add a book", url: "/books/add" }, { name: "My books", url: "/books" }],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
