import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Durga Jewellery — Hand-crafted Gold & Silver",
    short_name: "Durga",
    description:
      "Heirloom jewellery hand-worked in 22k gold and 925 sterling silver. BIS-hallmarked, transparently priced.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F8F4EE",
    theme_color: "#6D1F32",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    categories: ["shopping", "lifestyle"],
  };
}
