import type { CollectionEntry } from 'astro:content';

export function getSortedEntries(entries: CollectionEntry<'entries'>[]): CollectionEntry<'entries'>[] {
  return entries.toSorted((a, b) => (a.data.publishedAt < b.data.publishedAt ? 1 : -1));
}
