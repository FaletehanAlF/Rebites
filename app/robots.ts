import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '') || 'https://rebitess.netlify.app';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/auth/',
        '/dashboard/',
        '/home',
        '/riwayatPesanan',
        '/alamat',
        '/notifikasi',
        '/pengaturan',
        '/toko-diikuti',
        '/langganan',
        '/profile',
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
