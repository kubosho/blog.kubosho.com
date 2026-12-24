import * as fc from 'fast-check';
import type { Link } from 'mdast';
import parse from 'remark-parse';
import { unified } from 'unified';
import { describe, expect, it } from 'vitest';

import { collectionEntryFactory } from '../entry/__mocks__/collectionEntry.factory';
import { generateLlmsTxt } from './llmsTxtGenerator';

// Random characters alone rarely combine into Markdown syntax.
const markdownSyntax = fc.constantFrom('[', ']', '](', '`', '\\', '<b>', '<!--', '![', '*', '&amp;');
const title = fc
  .array(fc.oneof(fc.string({ unit: 'grapheme' }), markdownSyntax), { minLength: 1 })
  .map((parts) => parts.join('').trim())
  .filter((text) => text !== '');

function extractEntryLinks(markdown: string): { title: string; url: string }[] {
  const list = unified()
    .use(parse)
    .parse(markdown)
    .children.find((node) => node.type === 'list');

  return (list?.children ?? []).map((item) => {
    const paragraph = item.children[0];
    const link = paragraph?.type === 'paragraph' ? paragraph.children[0] : undefined;
    return link?.type === 'link' ? { title: toText(link), url: link.url } : { title: '(not a link)', url: '' };
  });
}

function toText(link: Link): string {
  return link.children.map((child) => ('value' in child ? child.value : `(${child.type})`)).join('');
}

describe('generateLlmsTxt', () => {
  it('should list the Markdown URL of each entry', () => {
    // Arrange
    const publishedAt = new Date('2024-01-15T00:00:00.000Z');
    const entries = [
      collectionEntryFactory.build({ id: 'foo', data: { title: '記事1', excerpt: '記事1の説明', publishedAt } }),
      collectionEntryFactory.build({ id: 'bar', data: { title: '記事2', publishedAt } }),
    ];
    const metadata = { title: 'ブログ', description: 'ブログの説明', baseUrl: 'https://example.com' };

    // Act
    const result = generateLlmsTxt(entries, metadata);

    // Assert
    expect(result).toBe(`# ブログ

> ブログの説明

## 記事

- [記事1](https://example.com/entries/foo.md): 記事1の説明
- [記事2](https://example.com/entries/bar.md)

## Optional

- [このサイトについて](https://example.com/about)
- [フィード](https://example.com/feed)
`);
  });

  it('should list every entry as a link that reads as its title, in order, for any title', async () => {
    await fc.assert(
      fc.property(fc.array(title, { minLength: 1 }), (titles) => {
        // Arrange
        const entries = titles.map((title, i) => collectionEntryFactory.build({ id: `entry-${i}`, data: { title } }));
        const metadata = { title: 'ブログ', description: 'ブログの説明', baseUrl: 'https://example.com' };

        // Act
        const result = generateLlmsTxt(entries, metadata);

        // Assert
        expect(extractEntryLinks(result)).toEqual(
          titles.map((title, i) => ({ title, url: `https://example.com/entries/entry-${i}.md` })),
        );
      }),
      { seed: 1 },
    );
  });
});
