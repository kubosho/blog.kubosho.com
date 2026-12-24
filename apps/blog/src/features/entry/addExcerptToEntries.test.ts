import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';

import { collectionEntryFactory } from './__mocks__/collectionEntry.factory';
import { addExcerptToEntries } from './addExcerptToEntries';
import type { TinyCollectionEntry } from './tinyCollectionEntry';

function getCollectionEntry(): TinyCollectionEntry {
  const body = `このブログではGoogle Analyticsを導入しています。Google Analyticsによるアクセス解析をオプトアウトできるように、今までは[nanostores/react](https://github.com/nanostores/react)を使ってオプトアウト機能を実装して、オプトアウトの状態管理をしていました。

しかしオプトアウトの状態を管理するためだけにライブラリを使うのはオーバーエンジニアリングだと考えたのと、ページの初期レンダリング時にUIと状態が合わないことが気になっていました。`;

  return collectionEntryFactory.build({
    body,
  });
}

const htmlComment = fc
  .string({ unit: 'grapheme' })
  .filter((text) => !text.includes('-->'))
  .map((text) => `<!-- ${text} -->`);
const lineWithoutText = fc.oneof(fc.constantFrom('', '  '), htmlComment);

describe('addExcerptToEntries', () => {
  test('should add excerpt to entries', async () => {
    // Given
    const entries = [getCollectionEntry()];
    const expected =
      'このブログではGoogle Analyticsを導入しています。Google Analyticsによるアクセス解析をオプトアウトできるように、今まではnanostores/reactを使ってオプトアウト機能を実装して、オプトアウトの状態管理をしていました。';

    // When
    const result = await addExcerptToEntries(entries);

    // Then
    expect(result[0]?.data.excerpt).toBe(expected);
  });

  test('should skip lines that have no text', async () => {
    // Arrange
    const entries = [
      collectionEntryFactory.build({ body: '<!-- comment -->\n\n本文の1行目です。\n\n本文の2行目です。' }),
    ];

    // Act
    const result = await addExcerptToEntries(entries);

    // Assert
    expect(result[0]?.data.excerpt).toBe('本文の1行目です。');
  });

  test('should return the same excerpt no matter how many lines without text come first', async () => {
    await fc.assert(
      fc.asyncProperty(fc.array(lineWithoutText), async (lines) => {
        // Arrange
        const body = [...lines, '本文の1行目です。', '本文の2行目です。'].join('\n');
        const entries = [collectionEntryFactory.build({ body })];

        // Act
        const result = await addExcerptToEntries(entries);

        // Assert
        expect(result[0]?.data.excerpt).toBe('本文の1行目です。');
      }),
      { seed: 1 },
    );
  });
});
