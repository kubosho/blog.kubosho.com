import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import fm from 'front-matter';

import { pathList } from '../../../constants/pathList';
import { SITE_URL } from '../../../constants/siteData';
import { createEntryId } from '../entry/createEntryId';

interface EntryDates {
  publishedAt: Date;
  revisedAt?: Date;
}

export function createEntryLastmodMap(articlesDir: string): Map<string, string> {
  const filePaths = readdirSync(articlesDir, { encoding: 'utf8', recursive: true }).filter((filePath) =>
    /\.mdx?$/.test(filePath),
  );

  return new Map(
    filePaths.map((filePath) => {
      const { attributes } = fm<EntryDates>(readFileSync(path.join(articlesDir, filePath), 'utf8'));
      const lastmod = attributes.revisedAt ?? attributes.publishedAt;

      return [`${SITE_URL}/${pathList.entries}/${createEntryId(filePath)}`, lastmod.toISOString()];
    }),
  );
}
