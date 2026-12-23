import { describe, expect, it } from 'vitest';

import { collectionEntryFactory } from '../entry/__mocks__/collectionEntry.factory';
import { generateLlmsTxt } from './llmsTxtGenerator';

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
});
