import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

import { ARTICLES_DIR } from '../constants/articlesDir';
import { createEntryId } from './features/entry/createEntryId';

const entries = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: ARTICLES_DIR,
    // The sitemap looks up lastmod by URLs built with createEntryId, so page URLs must use it too.
    generateId: ({ entry }) => createEntryId(entry),
  }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string().optional(),
    publishedAt: z.date(),
    revisedAt: z.date().optional(),
    categories: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    heroImageUrl: z.string().optional(),
    ogImageUrl: z.string().optional(),
  }),
});

export const collections = { entries };
