import { getCollection } from 'astro:content';

import { generateSitemap } from '../features/sitemap/sitemapGenerator';

export const GET = async (): Promise<Response> => {
  const entries = await getCollection('entries');

  return new Response(generateSitemap(entries, import.meta.env.SITE), {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
};
