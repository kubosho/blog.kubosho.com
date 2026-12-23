import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createEntryLastmodMap } from './entryLastmod';

describe('createEntryLastmodMap', () => {
  let articlesDir: string;

  beforeEach(() => {
    articlesDir = mkdtempSync(path.join(tmpdir(), 'articles-'));
  });

  afterEach(() => {
    rmSync(articlesDir, { recursive: true });
  });

  it('should use the revised date when the entry has been revised', () => {
    // Arrange
    const content = '---\npublishedAt: 2024-01-15T00:00:00.000Z\nrevisedAt: 2024-02-20T00:00:00.000Z\n---\n';
    writeFileSync(path.join(articlesDir, 'revised.md'), content);

    // Act
    const result = createEntryLastmodMap(articlesDir);

    // Assert
    expect(result.get('https://blog.kubosho.com/entries/revised')).toBe('2024-02-20T00:00:00.000Z');
  });

  it('should use the published date when the entry has not been revised', () => {
    // Arrange
    writeFileSync(path.join(articlesDir, 'published.md'), '---\npublishedAt: 2024-01-15T00:00:00.000Z\n---\n');

    // Act
    const result = createEntryLastmodMap(articlesDir);

    // Assert
    expect(result.get('https://blog.kubosho.com/entries/published')).toBe('2024-01-15T00:00:00.000Z');
  });

  it('should match the lowercase URL of an entry whose file name has uppercase letters', () => {
    // Arrange
    writeFileSync(path.join(articlesDir, 'useFakeTimers.md'), '---\npublishedAt: 2024-01-15T00:00:00.000Z\n---\n');

    // Act
    const result = createEntryLastmodMap(articlesDir);

    // Assert
    expect([...result.keys()]).toEqual(['https://blog.kubosho.com/entries/usefaketimers']);
  });
});
