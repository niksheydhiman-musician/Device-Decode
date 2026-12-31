import { SITE_CONFIG } from '../config/site';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ArticleSchemaInput {
  type?: 'Article' | 'TechArticle';
  headline: string;
  description: string;
  datePublished: string;
  dateModified: string;
  url: string;
}

export function ensureTrailingSlash(pathOrUrl: string): string {
  if (!pathOrUrl) return '/';
  const [withoutHash, hash] = pathOrUrl.split('#');
  const [base, query] = withoutHash.split('?');
  const hasFileExt = /\.[a-z0-9]+$/i.test(base);
  const normalizedBase = base === '/' || hasFileExt || base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
}

export function buildCanonicalUrl(pathOrUrl: string): string {
  return new URL(ensureTrailingSlash(pathOrUrl), SITE_CONFIG.url).toString();
}

export function buildBreadcrumbJsonLd(breadcrumbs: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((b, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: b.name,
      item: buildCanonicalUrl(b.url),
    })),
  };
}

export function buildArticleJsonLd(article: ArticleSchemaInput) {
  const canonicalPageUrl = buildCanonicalUrl(article.url);
  return {
    '@context': 'https://schema.org',
    '@type': article.type || 'Article',
    headline: article.headline,
    description: article.description,
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalPageUrl,
    },
    author: {
      '@type': 'Person',
      name: SITE_CONFIG.author.fullName,
      url: buildCanonicalUrl(SITE_CONFIG.author.schemaUrl),
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      url: `${SITE_CONFIG.url}/`,
    },
  };
}

export function buildFaqJsonLd(items: FaqItem[]) {
  const cleaned = items
    .map((item) => ({
      question: item.question.trim(),
      answer: item.answer.trim(),
    }))
    .filter((item) => item.question.length > 0 && item.answer.length > 0);

  if (cleaned.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: cleaned.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

function stripMarkdownToText(raw: string): string {
  return raw
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts visible Q&A pairs from a Markdown FAQ section (for example,
 * "## FAQs" or "## Frequently Asked Questions" with child question headings).
 * Stops at the next heading of equal or higher level so unrelated content is never pulled in.
 */
export function extractFaqsFromMarkdown(markdown: string): FaqItem[] {
  if (!markdown) return [];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const headingRe = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
  const faqHeadingRe = /\b(faqs?|frequently asked questions?)\b/i;

  let faqSectionLevel = 0;
  let currentQuestion: string | null = null;
  let questionLevel = 0;
  let answerLines: string[] = [];
  const results: FaqItem[] = [];

  const flush = () => {
    if (!currentQuestion) return;
    const question = stripMarkdownToText(currentQuestion);
    const answer = stripMarkdownToText(answerLines.join('\n'));
    if (question && answer) {
      results.push({ question, answer });
    }
    currentQuestion = null;
    answerLines = [];
  };

  for (const line of lines) {
    const match = line.match(headingRe);
    if (match) {
      const level = match[1].length;
      const text = match[2].trim();

      if (faqSectionLevel === 0) {
        if (faqHeadingRe.test(text)) {
          faqSectionLevel = level;
        }
        continue;
      }

      if (level <= faqSectionLevel) {
        flush();
        faqSectionLevel = 0;
        questionLevel = 0;
        continue;
      }

      if (questionLevel === 0 || level === questionLevel) {
        flush();
        questionLevel = level;
        currentQuestion = text;
        continue;
      }
    }

    if (faqSectionLevel > 0 && currentQuestion) {
      if (line.trim().startsWith('<!--') && line.trim().endsWith('-->')) {
        continue;
      }
      answerLines.push(line);
    }
  }

  flush();
  return results;
}

export function resolvePageFaqs(frontmatterFaqs?: FaqItem[], markdownBody?: string): FaqItem[] {
  const fromFrontmatter = (frontmatterFaqs || []).filter(
    (item) => item.question.trim().length > 0 && item.answer.trim().length > 0
  );
  if (fromFrontmatter.length > 0) {
    return fromFrontmatter;
  }
  return extractFaqsFromMarkdown(markdownBody || '');
}
