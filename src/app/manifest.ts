import type { MetadataRoute } from "next";

import { getDictionary } from "@/content";

export default function manifest(): MetadataRoute.Manifest {
  const { meta } = getDictionary("ar");
  return {
    name: meta.title,
    short_name: meta.name,
    description: meta.description,
    lang: "ar",
    dir: "rtl",
    start_url: "/",
    display: "standalone",
    background_color: "#EBD5AC",
    theme_color: "#EBD5AC",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
