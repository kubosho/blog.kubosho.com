import stringify from 'remark-stringify';
import { unified } from 'unified';

import { pathList } from '../../../constants/pathList';
import type { TinyCollectionEntry } from '../entry/tinyCollectionEntry';

interface WebSiteMetadata {
  title: string;
  description: string;
  baseUrl: string;
}

function createMarkdownLink(text: string, url: string): string {
  return unified()
    .use(stringify, { resourceLink: true })
    .stringify({
      type: 'root',
      children: [{ type: 'paragraph', children: [{ type: 'link', url, children: [{ type: 'text', value: text }] }] }],
    })
    .trimEnd();
}

export function generateLlmsTxt(entries: TinyCollectionEntry[], metadata: WebSiteMetadata): string {
  const { title, description, baseUrl } = metadata;

  const entryLines = entries.map(({ data, id }) => {
    const link = `- ${createMarkdownLink(data.title, `${baseUrl}/${pathList.entries}/${id}.md`)}`;
    return data.excerpt == null || data.excerpt === '' ? link : `${link}: ${data.excerpt}`;
  });

  return `# ${title}

> ${description}

## 記事

${entryLines.join('\n')}

## Optional

- [このサイトについて](${baseUrl}/${pathList.about})
- [フィード](${baseUrl}/${pathList.feed})
`;
}
