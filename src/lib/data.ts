import categoriesRaw from '../data/categories.json';
import earbudsRaw from '../data/earbuds/products.json';
import { scoreEarbud } from './scoring';
import type { EarbudProduct, ProductScoreCard } from './types';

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

function toNumOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : null;
}

function toBoolOrNull(value: unknown): boolean | null {
  if (value === null || value === undefined || value === '' || value === 'null') return null;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return null;
}

function toStrOrNull(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toStr(value: unknown, fallback = 'Not disclosed'): string {
  return toStrOrNull(value) ?? fallback;
}

function toStrList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean);
}

function toStrListOrNull(value: unknown): string[] | null {
  const items = toStrList(value);
  return items.length > 0 ? items : null;
}

/**
 * Normalizes raw JSON entries so omitted optional fields (for example when saved
 * by Sveltia CMS with omit_empty_optional_fields: true) behave identically to
 * explicit null values across scoring, comparisons, and product pages.
 */
export function normalizeEarbud(raw: Partial<EarbudProduct>): EarbudProduct {
  const rs = (raw.specs ?? {}) as Partial<EarbudProduct['specs']>;
  const ranc = (rs.anc ?? {}) as Partial<EarbudProduct['specs']['anc']>;
  const rmics = (rs.mics ?? {}) as Partial<EarbudProduct['specs']['mics']>;
  const rbat = (rs.battery ?? {}) as Partial<EarbudProduct['specs']['battery']>;
  const rchg = (rs.charging ?? {}) as Partial<EarbudProduct['specs']['charging']>;
  const rgam = (rs.gaming ?? {}) as Partial<EarbudProduct['specs']['gaming']>;
  const secondarySourceUrl = toStrOrNull(raw.secondarySourceUrl);

  return {
    id: toStr(raw.id, ''),
    slug: toStr(raw.slug, toStr(raw.id, '')),
    category: 'earbuds',
    brand: toStr(raw.brand, ''),
    model: toStr(raw.model, ''),
    fullName: toStr(raw.fullName, ''),
    launchDate: toStr(raw.launchDate),
    priceInr: toNumOrNull(raw.priceInr) ?? 0,
    priceDisplay: toStr(raw.priceDisplay, ''),
    mrpInr: toNumOrNull(raw.mrpInr),
    priceBand: (raw.priceBand ?? 'under-2k') as EarbudProduct['priceBand'],
    accentHex: toStr(raw.accentHex, '#1F2937'),
    caseHex: toStr(raw.caseHex, '#2D3748'),
    shortTagline: toStr(raw.shortTagline, ''),
    needs: toStrList(raw.needs) as EarbudProduct['needs'],
    pros: toStrList(raw.pros),
    limits: toStrList(raw.limits),
    whoShouldBuy: toStr(raw.whoShouldBuy, ''),
    alternatives: toStrList(raw.alternatives),
    sourceUrl: toStr(raw.sourceUrl, ''),
    sourceName: toStr(raw.sourceName, ''),
    ...(secondarySourceUrl ? { secondarySourceUrl } : {}),
    amazonUrl: toStrOrNull(raw.amazonUrl) ?? '',
    flipkartUrl: toStrOrNull(raw.flipkartUrl) ?? '',
    dateChecked: toStr(raw.dateChecked, ''),
    specs: {
      formFactor: toStr(rs.formFactor),
      formStyle: (rs.formStyle ?? 'stem') as EarbudProduct['specs']['formStyle'],
      driverSizeMm: toNumOrNull(rs.driverSizeMm),
      driverType: toStr(rs.driverType),
      hasDualDriver: Boolean(rs.hasDualDriver ?? false),
      bluetoothVersion: toStrOrNull(rs.bluetoothVersion),
      codecs: toStrListOrNull(rs.codecs),
      anc: {
        supported: Boolean(ranc.supported ?? false),
        type: toStr(ranc.type, ranc.supported ? 'Active noise cancellation' : 'None'),
        claimedDb: toNumOrNull(ranc.claimedDb),
        adaptive: Boolean(ranc.adaptive ?? false),
      },
      transparencyMode: toBoolOrNull(rs.transparencyMode),
      transparencyNote: toStr(rs.transparencyNote),
      mics: {
        count: toNumOrNull(rmics.count),
        callNoiseReduction: toStr(rmics.callNoiseReduction),
        hasBoneConductionOrVpu: Boolean(rmics.hasBoneConductionOrVpu ?? false),
      },
      battery: {
        budsAncOffHours: toNumOrNull(rbat.budsAncOffHours),
        totalAncOffHours: toNumOrNull(rbat.totalAncOffHours),
        budsAncOnHours: toNumOrNull(rbat.budsAncOnHours),
        totalAncOnHours: toNumOrNull(rbat.totalAncOnHours),
        note: toStr(rbat.note, 'Brand claim.'),
      },
      charging: {
        fullChargeMinutes: toNumOrNull(rchg.fullChargeMinutes),
        chargingTimeText: toStr(rchg.chargingTimeText),
        fastChargeText: toStr(rchg.fastChargeText),
        fastChargeMinutesForHours: toNumOrNull(rchg.fastChargeMinutesForHours),
        wirelessCharging: Boolean(rchg.wirelessCharging ?? false),
      },
      gaming: {
        gamingMode: toBoolOrNull(rgam.gamingMode),
        latencyMs: toNumOrNull(rgam.latencyMs),
        note: toStr(rgam.note),
      },
      multipoint: toBoolOrNull(rs.multipoint),
      multipointNote: toStr(rs.multipointNote),
      appSupport: toBoolOrNull(rs.appSupport),
      appAndEq: toStr(rs.appAndEq),
      customEq: toBoolOrNull(rs.customEq),
      spatialAudio: toBoolOrNull(rs.spatialAudio),
      spatialAudioNote: toStr(rs.spatialAudioNote),
      wearDetection: toBoolOrNull(rs.wearDetection),
      controls: toStr(rs.controls),
      ipRating: toStrOrNull(rs.ipRating),
      ipDustRating: toNumOrNull(rs.ipDustRating),
      ipWaterRating: toNumOrNull(rs.ipWaterRating),
      weightPerBudG: toNumOrNull(rs.weightPerBudG),
      weightCaseG: toNumOrNull(rs.weightCaseG),
      weightDisplay: toStr(rs.weightDisplay),
      colours: toStrListOrNull(rs.colours),
      warranty: toStr(rs.warranty),
    },
  };
}

export const earbuds: ScoredEarbud[] = (earbudsRaw as Partial<EarbudProduct>[]).map((raw) => {
  const p = normalizeEarbud(raw);
  return {
    ...p,
    scores: scoreEarbud(p),
  };
});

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
    href: '/compare/?ids=oneplus-nord-buds-4,cmf-buds-2-plus,sony-wf-1000xm6&p=calls,travel,battery,music,gym,gaming',
    ids: ['oneplus-nord-buds-4', 'cmf-buds-2-plus', 'sony-wf-1000xm6'],
  },
  {
    id: 'music',
    label: 'Music lovers',
    desc: 'Dual drivers, LDAC, LHDC 5.0, aptX Lossless, and custom EQ.',
    href: '/compare/?ids=motorola-moto-buds-2,oneplus-buds-4,sennheiser-mtw5&p=music,travel,calls,battery,gym,gaming',
    ids: ['motorola-moto-buds-2', 'oneplus-buds-4', 'sennheiser-mtw5'],
  },
  {
    id: 'gym',
    label: 'Gym & sweat',
    desc: 'IP54 to IP57 protection and light, secure fits.',
    href: '/compare/?ids=oneplus-nord-buds-3r,oneplus-nord-buds-4,samsung-galaxy-buds4-pro&p=gym,battery,music,calls,travel,gaming',
    ids: ['oneplus-nord-buds-3r', 'oneplus-nord-buds-4', 'samsung-galaxy-buds4-pro'],
  },
  {
    id: 'gaming',
    label: 'Mobile gaming',
    desc: 'Dedicated low-latency modes claiming 45 ms to 60 ms.',
    href: '/compare/?ids=boat-airdopes-141-elite-anc,realme-buds-air-7,oneplus-buds-4&p=gaming,battery,music,gym,calls,travel',
    ids: ['boat-airdopes-141-elite-anc', 'realme-buds-air-7', 'oneplus-buds-4'],
  },
  {
    id: 'travel',
    label: 'Travel & ANC',
    desc: 'Adaptive noise cancellation for metros, buses, and flights.',
    href: '/compare/?ids=oneplus-buds-4,bose-qc-ultra-2nd-gen,sony-wf-1000xm6&p=travel,battery,music,calls,gym,gaming',
    ids: ['oneplus-buds-4', 'bose-qc-ultra-2nd-gen', 'sony-wf-1000xm6'],
  },
  {
    id: 'battery',
    label: 'Long battery',
    desc: 'High single-charge and case totals with fast charging.',
    href: '/compare/?ids=noise-buds-x2,boat-nirvana-ion-anc,jbl-tune-beam-2&p=battery,travel,calls,music,gym,gaming',
    ids: ['noise-buds-x2', 'boat-nirvana-ion-anc', 'jbl-tune-beam-2'],
  },
];
