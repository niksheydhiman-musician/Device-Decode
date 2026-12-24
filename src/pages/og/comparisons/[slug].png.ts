import type { APIRoute, GetStaticPaths } from 'astro';
import { getPublishedComparisons } from '../../../lib/content';
import { generateComparisonOgPng } from '../../../lib/og-images';

export const getStaticPaths: GetStaticPaths = async () => {
  const comparisons = await getPublishedComparisons();
  return comparisons.map((comparison) => ({
    params: { slug: comparison.slug },
    props: { products: comparison.products },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const png = await generateComparisonOgPng(props.products);
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};
