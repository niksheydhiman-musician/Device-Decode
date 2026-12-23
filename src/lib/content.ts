import { getCollection, type CollectionEntry } from 'astro:content';
import { getEarbudById, type ScoredEarbud } from './data';
import { evaluateComparison, type VerdictResult } from './compare-verdict';
import type { PriceBandId } from './types';

export type GuideEntry = CollectionEntry<'guides'>;
export type BlogEntry = CollectionEntry<'blog'>;
export type ComparisonEntry = CollectionEntry<'comparisons'>;

export interface EnrichedComparison {
  entry: ComparisonEntry;
  slug: string;
  products: ScoredEarbud[];
  brands: string[];
  priceBands: PriceBandId[];
  useCases: Array<'calls' | 'music' | 'gym' | 'gaming' | 'travel' | 'battery'>;
  pricesCheckedOn: string;
  verdict: VerdictResult;
}

function byNewest(
  a: { data: { updated: string; date: string; title: string } },
  b: { data: { updated: string; date: string; title: string } }
): number {
  if (a.data.updated !== b.data.updated) return b.data.updated.localeCompare(a.data.updated);
  if (a.data.date !== b.data.date) return b.data.date.localeCompare(a.data.date);
  return a.data.title.localeCompare(b.data.title);
}

export async function getPublishedGuides(): Promise<GuideEntry[]> {
  const all = await getCollection('guides', ({ data }) => !data.draft);
  return all.sort(byNewest);
}

export async function getPublishedBlogPosts(): Promise<BlogEntry[]> {
  const all = await getCollection('blog', ({ data }) => !data.draft);
  return all.sort(byNewest);
}

function enrichComparison(entry: ComparisonEntry): EnrichedComparison {
  const products: ScoredEarbud[] = entry.data.products.map((id) => {
    const found = getEarbudById(id);
    if (!found) {
      throw new Error(
        `Comparison "${entry.id}" references unknown product ID "${id}". Check src/data/earbuds/products.json.`
      );
    }
    return found;
  });

  const verdict = evaluateComparison(products, [], 'any');
  if (!verdict) {
    throw new Error(`Comparison "${entry.id}" must include at least 2 valid products.`);
  }

  const brands = Array.from(new Set(products.map((p) => p.brand)));
  const priceBands = Array.from(new Set(products.map((p) => p.priceBand)));
  const inferredNeeds = Array.from(new Set(products.flatMap((p) => p.needs)));
  const useCases =
    entry.data.useCases && entry.data.useCases.length > 0 ? entry.data.useCases : inferredNeeds;
  const pricesCheckedOn = products
    .map((p) => p.dateChecked)
    .sort()
    .at(-1) || entry.data.updated;

  return {
    entry,
    slug: entry.id,
    products,
    brands,
    priceBands,
    useCases,
    pricesCheckedOn,
    verdict,
  };
}

export async function getPublishedComparisons(): Promise<EnrichedComparison[]> {
  const all = await getCollection('comparisons', ({ data }) => !data.draft);
  return all.sort(byNewest).map(enrichComparison);
}

export async function getLatestComparisons(
  limit = 4,
  excludeSlug?: string
): Promise<EnrichedComparison[]> {
  const all = await getPublishedComparisons();
  return all.filter((c) => c.slug !== excludeSlug).slice(0, limit);
}
