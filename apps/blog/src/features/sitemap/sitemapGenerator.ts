import escapeHTML from 'escape-html';

import { pathList } from '../../../constants/pathList';
import type { TinyCollectionEntry } from '../entry/tinyCollectionEntry';

const STATIC_PAGE_PATHS = ['', pathList.about, pathList.entries, pathList.policy];

export function generateSitemap(entries: TinyCollectionEntry[], baseUrl: string): string {
  const createUrlElement = (path: string, lastmod?: Date): string => {
    const loc = `<loc>${escapeHTML(new URL(path, baseUrl).href)}</loc>`;
    return lastmod == null ? `<url>${loc}</url>` : `<url>${loc}<lastmod>${lastmod.toISOString()}</lastmod></url>`;
  };

  const tags = new Set(entries.flatMap(({ data }) => data.tags ?? []));

  const urlElements = [
    ...STATIC_PAGE_PATHS.map((path) => createUrlElement(path)),
    ...entries.map(({ data, id }) => createUrlElement(`${pathList.entries}/${id}`, data.revisedAt ?? data.publishedAt)),
    ...Array.from(tags, (tag) => createUrlElement(`${pathList.tags}/${tag}`)),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urlElements.join('')}</urlset>`;
}
