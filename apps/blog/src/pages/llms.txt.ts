import { getCollection } from 'astro:content';

import { retrieveTranslation } from '../../locales/i18n';
import { addExcerptToEntries } from '../features/entry/addExcerptToEntries';
import { getSortedEntries } from '../features/entry/getSortedEntries';
import { generateLlmsTxt } from '../features/llms/llmsTxtGenerator';

export const GET = async (): Promise<Response> => {
  const entries = await getCollection('entries');
  const modifiedEntries = await addExcerptToEntries(entries);
  const sortedEntries = getSortedEntries(modifiedEntries);
  const body = generateLlmsTxt(sortedEntries, {
    title: retrieveTranslation('website.title'),
    description: retrieveTranslation('website.description'),
    baseUrl: import.meta.env.SITE,
  });

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
