import type { MetadataRoute } from 'next';
import { getConfig } from '@/lib/config';
import { withBasePath } from '@/lib/sitePath.mjs';

export const dynamic = 'force-static';

const SITE_ORIGIN = 'https://zihaonova.github.io';

export default function sitemap(): MetadataRoute.Sitemap {
  const config = getConfig();
  const routes = [
    '/',
    ...config.navigation
      .filter((nav) => nav.type === 'page' && nav.target !== 'about')
      .map((nav) => `/${nav.target}/`),
  ];

  const lastModified = new Date();

  return routes.map((route) => ({
    url: `${SITE_ORIGIN}${withBasePath(route)}`,
    lastModified,
    changeFrequency: route === '/' ? 'weekly' : 'monthly',
    priority: route === '/' ? 1.0 : 0.8,
  }));
}
