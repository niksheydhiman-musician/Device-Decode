import type { APIRoute, GetStaticPaths } from 'astro';
import { getPublishedGuides } from '../../../lib/content';
import { generateGuideOgPng } from '../../../lib/og-images';

export const getStaticPaths: GetStaticPaths = async () => {
  const guides = await getPublishedGuides();
  return guides.map((guide) => ({
    params: { slug: guide.id },
    props: { title: guide.data.title, category: guide.data.category },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const png = await generateGuideOgPng(props.title, props.category);
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};
