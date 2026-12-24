import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../config/site';
import { earbuds } from '../lib/data';
import { getPublishedBlogPosts, getPublishedComparisons, getPublishedGuides } from '../lib/content';

export const GET: APIRoute = async () => {
  const [guides, blogPosts, comparisons] = await Promise.all([
    getPublishedGuides(),
    getPublishedBlogPosts(),
    getPublishedComparisons(),
  ]);

  const staticPaths = [
    '/',
    '/compare/',
    '/comparisons/',
    '/earbuds/',
    '/guides/',
    '/blog/',
    '/how-we-score/',
    '/about/',
    '/author/nikshey/',
    '/contact/',
    '/privacy-policy/',
    '/terms/',
    '/disclaimer/',
    '/cookie-policy/',
    '/editorial-policy/',
  ];

  const allUrls = [
    ...staticPaths.map((p) => ({ loc: `${SITE_CONFIG.url}${p}`, lastmod: SITE_CONFIG.lastDataChecked })),
    ...earbuds.map((e) => ({ loc: `${SITE_CONFIG.url}/earbuds/${e.slug}/`, lastmod: e.dateChecked })),
    ...comparisons.map((c) => ({ loc: `${SITE_CONFIG.url}/comparisons/${c.slug}/`, lastmod: c.entry.data.updated })),
    ...guides.map((g) => ({ loc: `${SITE_CONFIG.url}/guides/${g.id}/`, lastmod: g.data.updated })),
    ...blogPosts.map((b) => ({ loc: `${SITE_CONFIG.url}/blog/${b.id}/`, lastmod: b.data.updated })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
