import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../config/site';
import { blogPosts, earbuds, guides } from '../lib/data';

export const GET: APIRoute = () => {
  const staticPaths = [
    '/',
    '/compare',
    '/earbuds',
    '/guides',
    '/blog',
    '/how-we-score',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/disclaimer',
    '/cookie-policy',
    '/editorial-policy',
  ];

  const allUrls = [
    ...staticPaths.map((p) => ({ loc: `${SITE_CONFIG.url}${p}`, lastmod: SITE_CONFIG.lastDataChecked })),
    ...earbuds.map((e) => ({ loc: `${SITE_CONFIG.url}/earbuds/${e.slug}`, lastmod: e.dateChecked })),
    ...guides.map((g) => ({ loc: `${SITE_CONFIG.url}/guides/${g.slug}`, lastmod: g.updatedDate })),
    ...blogPosts.map((b) => ({ loc: `${SITE_CONFIG.url}/blog/${b.slug}`, lastmod: b.updatedDate })),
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
