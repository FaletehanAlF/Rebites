import type { MetadataRoute } from "next";

// Manifest PWA: membuat situs bisa dipasang sebagai aplikasi tanpa
// mengubah tumpukan teknologi. Ikon maskable memakai latar warna brand
// supaya aman di launcher Android yang memotong tepi ikon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ReBites - Marketplace Makanan Surplus UMKM",
    short_name: "ReBites",
    description:
      "Marketplace yang mempertemukan pelaku UMKM kuliner dengan pembeli untuk menyelamatkan makanan surplus yang masih layak konsumsi.",
    id: "/",
    start_url: "/home",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#247A4E",
    lang: "id",
    dir: "ltr",
    categories: ["shopping", "food"],
    icons: [
      { src: "/icons/icon-192.webp", sizes: "192x192", type: "image/webp", purpose: "any" },
      { src: "/icons/icon-512.webp", sizes: "512x512", type: "image/webp", purpose: "any" },
      { src: "/icons/icon-maskable-512.webp", sizes: "512x512", type: "image/webp", purpose: "maskable" },
    ],
  };
}
