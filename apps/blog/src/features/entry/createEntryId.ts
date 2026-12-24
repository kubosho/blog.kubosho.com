import path from 'node:path';

import { slug } from 'github-slugger';

export function createEntryId(filePath: string): string {
  const { dir, name } = path.parse(filePath);

  return path
    .join(dir, name)
    .split(path.sep)
    .map((segment) => slug(segment))
    .join('/');
}
