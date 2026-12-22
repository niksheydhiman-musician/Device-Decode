import categoriesRaw from '../data/categories.json';
import earbudsRaw from '../data/earbuds/products.json';
import guidesRaw from '../data/guides/guides.json';
import blogRaw from '../data/blog/posts.json';
import { scoreEarbud } from './scoring';
import type { ContentArticle, EarbudProduct, ProductScoreCard } from './types';

export interface ScoredEarbud extends EarbudProduct {
  scores: ProductScoreCard;
}

export interface CategoryMeta {
  id: string;
  name: string;
  shortName: string;
  description: string;
  href: string | null;
  compareHref: string | null;
  dataPath: string;
  status: 'active' | 'coming_soon';
  currency: string;
}

export const categories = categoriesRaw as CategoryMeta[];

export const earbuds: ScoredEarbud[] = (earbudsRaw as EarbudProduct[]).map((p) => ({
  ...p,
  scores: scoreEarbud(p),
}));

export const guides = guidesRaw as ContentArticle[];
export const blogPosts = blogRaw as ContentArticle[];

export function getEarbudById(id: string): ScoredEarbud | undefined {
  return earbuds.find((e) => e.id === id || e.slug === id);
}

export function getAllBrands(): string[] {
  return Array.from(new Set(earbuds.map((e) => e.brand))).sort((a, b) => a.localeCompare(b));
}

export function getAllCodecs(): string[] {
  const set = new Set<string>();
  for (const e of earbuds) {
    if (e.specs.codecs) {
      for (const c of e.specs.codecs) {
        set.add(c.replace(/\s*\(.*?\)/g, '').trim());
      }
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export const POPULAR_COMPARISONS: Array<{
  title: string;
  subtitle: string;
  ids: string[];
}> = [
  {
    title: 'moto buds 2 vs Redmi Buds 6 vs CMF Buds 2 Plus',
    subtitle: 'India ₹3,000 sweet spot showdown',
    ids: ['motorola-moto-buds-2', 'redmi-buds-6', 'cmf-buds-2-plus'],
  },
  {
    title: 'OnePlus Buds 4 vs Noise Master Buds 2 vs Nothing Ear (3a)',
    subtitle: 'Best mid-range upgrade under ₹10,000',
    ids: ['oneplus-buds-4', 'noise-master-buds-2', 'nothing-ear-3a'],
  },
  {
    title: 'AirPods Pro 3 vs Galaxy Buds4 Pro vs Sony WF-1000XM6',
    subtitle: 'Top flagship battle in India',
    ids: ['apple-airpods-pro-3', 'samsung-galaxy-buds4-pro', 'sony-wf-1000xm6'],
  },
  {
    title: 'OnePlus Nord Buds 3r vs Noise Buds N2 Pro vs boAt Nirvana Ion ANC',
    subtitle: 'Best everyday picks under ₹2,000',
    ids: ['oneplus-nord-buds-3r', 'noise-buds-n2-pro', 'boat-nirvana-ion-anc'],
  },
];

export const SHOP_BY_NEED: Array<{
  id: 'calls' | 'music' | 'gym' | 'gaming' | 'travel' | 'battery';
  label: string;
  desc: string;
  href: string;
  ids: string[];
}> = [
  {
    id: 'calls',
    label: 'Calls & office',
    desc: '6 to 8 mics, wind filtering, and dual-device switching.',
    href: '/compare?ids=oneplus-nord-buds-4,cmf-buds-2-plus,sony-wf-1000xm6&p=calls,travel,battery,music,gym,gaming',
    ids: ['oneplus-nord-buds-4', 'cmf-buds-2-plus', 'sony-wf-1000xm6'],
  },
  {
    id: 'music',
    label: 'Music lovers',
    desc: 'Dual drivers, LDAC, LHDC 5.0, aptX Lossless, and custom EQ.',
    href: '/compare?ids=motorola-moto-buds-2,oneplus-buds-4,sennheiser-mtw5&p=music,travel,calls,battery,gym,gaming',
    ids: ['motorola-moto-buds-2', 'oneplus-buds-4', 'sennheiser-mtw5'],
  },
  {
    id: 'gym',
    label: 'Gym & sweat',
    desc: 'IP54 to IP57 protection and light, secure fits.',
    href: '/compare?ids=oneplus-nord-buds-3r,oneplus-nord-buds-4,samsung-galaxy-buds4-pro&p=gym,battery,music,calls,travel,gaming',
    ids: ['oneplus-nord-buds-3r', 'oneplus-nord-buds-4', 'samsung-galaxy-buds4-pro'],
  },
  {
    id: 'gaming',
    label: 'Mobile gaming',
    desc: 'Dedicated low-latency modes claiming 45 ms to 60 ms.',
    href: '/compare?ids=boat-airdopes-141-elite-anc,realme-buds-air-7,oneplus-buds-4&p=gaming,battery,music,gym,calls,travel',
    ids: ['boat-airdopes-141-elite-anc', 'realme-buds-air-7', 'oneplus-buds-4'],
  },
  {
    id: 'travel',
    label: 'Travel & ANC',
    desc: 'Adaptive noise cancellation for metros, buses, and flights.',
    href: '/compare?ids=oneplus-buds-4,bose-qc-ultra-2nd-gen,sony-wf-1000xm6&p=travel,battery,music,calls,gym,gaming',
    ids: ['oneplus-buds-4', 'bose-qc-ultra-2nd-gen', 'sony-wf-1000xm6'],
  },
  {
    id: 'battery',
    label: 'Long battery',
    desc: 'High single-charge and case totals with fast charging.',
    href: '/compare?ids=noise-buds-x2,boat-nirvana-ion-anc,jbl-tune-beam-2&p=battery,travel,calls,music,gym,gaming',
    ids: ['noise-buds-x2', 'boat-nirvana-ion-anc', 'jbl-tune-beam-2'],
  },
];
