import type { CollectionEntry } from 'astro:content';
import { Factory } from 'fishery';

export const collectionEntryFactory = Factory.define<CollectionEntry<'entries'>>(({ sequence }) => ({
  body: `# Entry ${sequence}\n\nThis is the body of entry ${sequence}.`,
  collection: 'entries',
  data: {
    publishedAt: new Date(),
    title: `Entry ${sequence}`,
  },
  id: 'why-focus-on-improving-accessibility.md',
}));
