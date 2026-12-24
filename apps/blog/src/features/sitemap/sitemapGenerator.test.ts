import { readdirSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { collectionEntryFactory } from '../entry/__mocks__/collectionEntry.factory';
import { generateSitemap } from './sitemapGenerator';

const BASE_URL = 'https://example.com';
const publishedAt = new Date('2024-01-15T00:00:00.000Z');

function extractPaths(sitemap: string): string[] {
  return [...sitemap.matchAll(/<loc>https:\/\/example\.com(.*?)<\/loc>/g)].map((match) => match[1] ?? '');
}

describe('generateSitemap', () => {
  it('should list an entry with its revised date, or its published date when it has not been revised', () => {
    // Arrange
    const revisedAt = new Date('2024-02-20T00:00:00.000Z');
    const entries = [
      collectionEntryFactory.build({ id: 'revised', data: { publishedAt, revisedAt } }),
      collectionEntryFactory.build({ id: 'published', data: { publishedAt } }),
    ];

    // Act
    const result = generateSitemap(entries, BASE_URL);

    // Assert
    expect(result).toContain(
      '<url><loc>https://example.com/entries/revised</loc><lastmod>2024-02-20T00:00:00.000Z</lastmod></url>',
    );
    expect(result).toContain(
      '<url><loc>https://example.com/entries/published</loc><lastmod>2024-01-15T00:00:00.000Z</lastmod></url>',
    );
  });

  it('should list each tag once without lastmod', () => {
    // Arrange
    const entries = [
      collectionEntryFactory.build({ data: { publishedAt, tags: ['CSS', 'Astro'] } }),
      collectionEntryFactory.build({ data: { publishedAt, tags: ['CSS'] } }),
    ];

    // Act
    const result = generateSitemap(entries, BASE_URL);

    // Assert
    expect(extractPaths(result).filter((url) => url.startsWith('/tags/'))).toEqual(['/tags/CSS', '/tags/Astro']);
    expect(result).toContain('<url><loc>https://example.com/tags/CSS</loc></url>');
  });

  it('should list every static page in src/pages', () => {
    // Arrange
    const pageFiles = readdirSync(path.join(import.meta.dirname, '../../pages'))
      .filter((file) => /\.(astro|mdx?)$/.test(file))
      .map((file) => path.parse(file).name);

    // Act
    const result = generateSitemap([], BASE_URL);

    // Assert
    expect(extractPaths(result).toSorted()).toEqual(
      pageFiles.map((name) => (name === 'index' ? '/' : `/${name}`)).toSorted(),
    );
  });

  it('should percent-encode non-ASCII characters and escape "&" in the URL', () => {
    // Arrange
    const entries = [collectionEntryFactory.build({ id: '日本語&a', data: { publishedAt } })];

    // Act
    const result = generateSitemap(entries, BASE_URL);

    // Assert
    expect(extractPaths(result)).toContain('/entries/%E6%97%A5%E6%9C%AC%E8%AA%9E&amp;a');
  });
});
