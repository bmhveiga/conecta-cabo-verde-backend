import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.name,
    short_name: brand.name,
    description: brand.description,
    lang: "pt",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fcfdfb",
    theme_color: brand.primary,
    icons: [
      {src:"/brand/app-icon-192.png",sizes:"192x192",type:"image/png",purpose:"any"},
      {src:"/brand/app-icon-512.png",sizes:"512x512",type:"image/png",purpose:"any"},
    ],
  };
}
