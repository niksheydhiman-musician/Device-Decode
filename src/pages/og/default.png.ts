import type { APIRoute } from 'astro';
import { generateDefaultOgPng } from '../../lib/og-images';

export const GET: APIRoute = async () => {
  const png = await generateDefaultOgPng();
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};
