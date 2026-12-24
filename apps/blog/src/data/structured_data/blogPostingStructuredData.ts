import { pathList } from '../../../constants/pathList';
import { AUTHOR_SAME_AS_URLS, SITE_URL } from '../../../constants/siteData';
import { retrieveTranslation } from '../../../locales/i18n';

interface Params {
  title: string;
  content: string;
  url: string;
  imageUrl: string;
  publishedDateString: string;
  revisedDateString: string;
}

// https://developers.google.com/search/docs/data-types/article#non-amp
export interface BlogPostingStructuredData {
  '@context': 'http://schema.org';
  '@type': 'BlogPosting';
  articleBody: string;
  author: {
    '@type': 'Person';
    name: string;
    url: string;
    sameAs: readonly string[];
  };
  dateModified: string;
  datePublished: string;
  description: string;
  headline: string;
  image: string;
  url: string;
}

export function createBlogPostingStructuredData(params: Params): BlogPostingStructuredData {
  const { content, imageUrl, publishedDateString, revisedDateString, title, url } = params;

  const data = {
    '@context': 'http://schema.org' as const,
    '@type': 'BlogPosting' as const,
    articleBody: content,
    author: {
      '@type': 'Person' as const,
      name: retrieveTranslation('website.author'),
      url: `${SITE_URL}/${pathList.about}`,
      sameAs: AUTHOR_SAME_AS_URLS,
    },
    dateModified: revisedDateString,
    datePublished: publishedDateString,
    description: content,
    headline: title,
    image: imageUrl,
    url,
  };

  return data;
}
