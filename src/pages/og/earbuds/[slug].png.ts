import type { APIRoute, GetStaticPaths } from 'astro';
import { earbuds } from '../../../lib/data';
import { generateEarbudOgPng } from '../../../lib/og-images';

export const getStaticPaths: GetStaticPaths = async () => {
  return earbuds.map((product) => ({
    params: { slug: product.slug },
    props: { product },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const png = await generateEarbudOgPng(props.product);
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};
