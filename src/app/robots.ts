import type { MetadataRoute } from 'next';
import { withBasePath } from '@/lib/sitePath.mjs';

export const dynamic = 'force-static';

const SITE_ORIGIN = 'https://zihaonova.github.io';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${SITE_ORIGIN}${withBasePath('/sitemap.xml')}`,
  };
}
