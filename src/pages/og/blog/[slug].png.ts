import type { APIRoute, GetStaticPaths } from 'astro';
import { getPublishedBlogPosts } from '../../../lib/content';
import { generateBlogOgPng } from '../../../lib/og-images';

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getPublishedBlogPosts();
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { title: post.data.title, category: post.data.category },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const png = await generateBlogOgPng(props.title, props.category);
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};
