import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Omnara",
    short_name: "Omnara",
    description: "Marketplace de demostración.",
    start_url: "/es",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#111827",
    icons: [192, 512].map((size) => ({ src: `/assets/pwa/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
  };
}
