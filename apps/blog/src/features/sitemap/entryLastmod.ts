import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import fm from 'front-matter';
import { slug } from 'github-slugger';

import { pathList } from '../../../constants/pathList';
import { SITE_URL } from '../../../constants/siteData';

interface EntryDates {
  publishedAt: Date;
  revisedAt?: Date;
}

// The URL has to match the entry id that Astro's glob loader generates from the file path.
function createEntryUrl(filePath: string): string {
  const { dir, name } = path.parse(filePath);
  const id = path
    .join(dir, name)
    .split(path.sep)
    .map((segment) => slug(segment))
    .join('/');

  return `${SITE_URL}/${pathList.entries}/${id}`;
}

export function createEntryLastmodMap(articlesDir: string): Map<string, string> {
  const filePaths = readdirSync(articlesDir, { encoding: 'utf8', recursive: true }).filter((filePath) =>
    /\.mdx?$/.test(filePath),
  );

  return new Map(
    filePaths.map((filePath) => {
      const { attributes } = fm<EntryDates>(readFileSync(path.join(articlesDir, filePath), 'utf8'));
      const lastmod = attributes.revisedAt ?? attributes.publishedAt;

      return [createEntryUrl(filePath), lastmod.toISOString()];
    }),
  );
}
