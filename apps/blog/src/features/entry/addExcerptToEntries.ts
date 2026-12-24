import type { CollectionEntry } from 'astro:content';

import { convertMarkdownToPlainText } from './entryConverter';

async function extractFirstNonEmptyText(body: string): Promise<string> {
  for (const line of body.split('\n')) {
    const text = (await convertMarkdownToPlainText(line)).trim();
    if (text !== '') {
      return text;
    }
  }

  return '';
}

export async function addExcerptToEntries(
  entries: CollectionEntry<'entries'>[],
): Promise<CollectionEntry<'entries'>[]> {
  return await Promise.all(
    entries.map(async (entry) => {
      const hasExcerpt = entry.data.excerpt != null;
      if (hasExcerpt) {
        return entry;
      }

      const excerpt = await extractFirstNonEmptyText(entry.body ?? '');

      return {
        ...entry,
        data: {
          ...entry.data,
          excerpt,
        },
      };
    }),
  );
}
