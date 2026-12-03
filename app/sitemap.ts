import type { MetadataRoute } from 'next';
import { CATEGORIES } from '@/lib/categories';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '') || 'https://rebitess.netlify.app';
const LAST_MODIFIED = new Date('2026-12-03T00:00:00.000Z');

const PUBLIC_PATHS = ['/', '/fitur', '/tentang-kami', '/dampak', '/blog', '/hubungi-kami', '/privacy'];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PUBLIC_PATHS.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'weekly' as const,
      priority: path === '/' ? 1 : 0.7,
    })),
    ...CATEGORIES.map((category) => ({
      url: `${SITE_URL}/makanan/${category.id}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ];
}
