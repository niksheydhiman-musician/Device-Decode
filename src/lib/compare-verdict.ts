import { PRIORITY_LABELS, PRIORITY_TO_FACTORS, SCORE_LABELS } from './scoring';
import type { PriorityKey } from './scoring';
import type { ProductScoreCard, ProductSpecs } from './types';

export type { PriorityKey };

export const PRIORITY_KEYS: PriorityKey[] = ['calls', 'music', 'gym', 'gaming', 'travel', 'battery'];
export const SELECTED_PRIORITY_WEIGHTS = [50, 32, 22, 16, 12, 8];
export const UNSELECTED_BASELINE_WEIGHT = 4;
export const CLOSE_CALL_THRESHOLD = 0.4;

export interface ComparableProduct {
  id: string;
  slug: string;
  brand: string;
  model: string;
  fullName: string;
  priceInr: number;
  priceDisplay: string;
  priceBand: string;
  accentHex: string;
  caseHex: string;
  launchDate: string;
  sourceName: string;
  sourceUrl: string;
  amazonUrl?: string;
  flipkartUrl?: string;
  dateChecked: string;
  pros?: string[];
  limits: string[];
  whoShouldBuy?: string;
  specs: ProductSpecs;
  scores: ProductScoreCard;
}

export interface RankedProduct {
  product: ComparableProduct;
  match: number;
  vfm: number;
}

export interface VerdictResult {
  pool: ComparableProduct[];
  budgetNote: string;
  ranked: RankedProduct[];
  winner: RankedProduct;
  runner: RankedProduct | null;
  isClose: boolean;
  bestValue: RankedProduct;
  basisLabel: string;
  reason: string;
  giveUp: string;
}

export function isValidBuyUrl(url?: string | null): boolean {
  return typeof url === 'string' && /^https?:\/\/\S+/i.test(url.trim());
}

export function isBalancedState(selectedPriorities: string[], budget: string): boolean {
  return selectedPriorities.length === 0 && budget === 'any';
}

export function getPriorityWeights(selectedPriorities: string[]): Record<PriorityKey, number> {
  const weights = {} as Record<PriorityKey, number>;
  if (selectedPriorities.length === 0) {
    for (const k of PRIORITY_KEYS) {
      weights[k] = 1;
    }
    return weights;
  }
  for (const k of PRIORITY_KEYS) {
    const idx = selectedPriorities.indexOf(k);
    weights[k] =
      idx >= 0
        ? (SELECTED_PRIORITY_WEIGHTS[idx] ?? SELECTED_PRIORITY_WEIGHTS[SELECTED_PRIORITY_WEIGHTS.length - 1])
        : UNSELECTED_BASELINE_WEIGHT;
  }
  return weights;
}

export function computeMatchScore(product: ComparableProduct, selectedPriorities: string[]): number {
  const pWeights = getPriorityWeights(selectedPriorities);
  let weightedSum = 0;
  let totalWeight = 0;

  for (const prio of PRIORITY_KEYS) {
    const pWeight = pWeights[prio];
    const map = PRIORITY_TO_FACTORS[prio];
    for (const factorKey of Object.keys(map) as Array<keyof typeof map>) {
      const fScore = product.scores.factors[factorKey]?.score;
      if (fScore === null || fScore === undefined) continue;
      const factorWeight = map[factorKey];
      if (factorWeight === undefined) continue;
      const w = pWeight * factorWeight;
      weightedSum += fScore * w;
      totalWeight += w;
    }
  }

  const rawScore = totalWeight > 0 ? weightedSum / totalWeight : (product.scores.overall ?? 0);
  return Math.round(rawScore * 10) / 10;
}

export function evaluateComparison(
  items: ComparableProduct[],
  selectedPriorities: string[] = [],
  budget: string = 'any'
): VerdictResult | null {
  if (items.length < 2) return null;

  const maxPrice = budget === 'any' ? Infinity : Number(budget);
  const inBudget = items.filter((p) => p.priceInr <= maxPrice);
  const pool = inBudget.length > 0 ? inBudget : items;
  const budgetNote =
    inBudget.length === 0 && budget !== 'any'
      ? `None of the selected earbuds sit under ₹${maxPrice.toLocaleString('en-IN')}. Showing the best match from your selected list instead.`
      : '';

  const ranked: RankedProduct[] = pool
    .map((p) => ({
      product: p,
      match: computeMatchScore(p, selectedPriorities),
      vfm: p.scores.factors.valueForMoney.score ?? 0,
    }))
    .sort((a, b) => b.match - a.match || (b.product.scores.overall ?? 0) - (a.product.scores.overall ?? 0));

  const winner = ranked[0];
  const runner = ranked[1] ?? null;
  const isClose = runner !== null && Math.abs(winner.match - runner.match) <= CLOSE_CALL_THRESHOLD;
  const bestValue = ranked.slice().sort((a, b) => b.vfm - a.vfm || a.product.priceInr - b.product.priceInr)[0];

  const factorPairs = (Object.keys(winner.product.scores.factors) as Array<keyof typeof winner.product.scores.factors>)
    .filter((k) => k !== 'valueForMoney' && winner.product.scores.factors[k].score !== null)
    .sort((a, b) => (winner.product.scores.factors[b].score ?? 0) - (winner.product.scores.factors[a].score ?? 0));
  const bestArea = SCORE_LABELS[factorPairs[0]] || 'overall balance';
  const secondArea = SCORE_LABELS[factorPairs[1]] || 'daily usability';

  const basisLabel = isBalancedState(selectedPriorities, budget)
    ? 'Based on balanced priorities'
    : selectedPriorities.length === 0
      ? 'Based on balanced priorities and your budget'
      : 'Based on your priorities';

  let leadText = '';
  if (selectedPriorities.length === 0) {
    leadText = `${winner.product.fullName} comes out ahead with a balanced score of ${winner.match.toFixed(1)} out of 10 across calls, music, gym, gaming, travel, and battery.`;
  } else {
    const pickedNames = selectedPriorities
      .slice(0, 2)
      .map((k) => (PRIORITY_LABELS[k as PriorityKey] || k).toLowerCase());
    const focusText = pickedNames.length === 1 ? pickedNames[0] : `${pickedNames[0]} and ${pickedNames[1]}`;
    leadText = `${winner.product.fullName} leads your ranking for ${focusText} with a match score of ${winner.match.toFixed(1)} out of 10.`;
  }

  const reason =
    `${leadText} It stands out most on ${bestArea.toLowerCase()} and ${secondArea.toLowerCase()} based on disclosed specs. ` +
    (isClose && runner
      ? `This is a close call against ${runner.product.model} (${runner.match.toFixed(1)}/10), so check fit, price, and missing specs before deciding.`
      : 'It stays ahead even after ignoring undisclosed specs.');

  const giveUp =
    winner.product.limits && winner.product.limits.length > 0
      ? winner.product.limits[0]
      : 'Some secondary specs are not disclosed on the official brand page.';

  return {
    pool,
    budgetNote,
    ranked,
    winner,
    runner,
    isClose,
    bestValue,
    basisLabel,
    reason,
    giveUp,
  };
}

export interface SpecRowDef {
  label: string;
  get: (p: ComparableProduct) => string;
}

export interface SpecGroupDef {
  title: string;
  rows: SpecRowDef[];
}

function fmtBool(v: boolean | null | undefined, yesText = 'Yes', noText = 'No'): string {
  if (v === null || v === undefined) return 'Not disclosed';
  return v ? yesText : noText;
}

export const SPEC_GROUPS: SpecGroupDef[] = [
  {
    title: 'Overview',
    rows: [
      { label: 'Current price (INR)', get: (p) => p.priceDisplay },
      { label: 'Launch date', get: (p) => p.launchDate },
      { label: 'Form factor', get: (p) => p.specs.formFactor },
      {
        label: 'Overall spec score',
        get: (p) => (p.scores.overall !== null ? `${p.scores.overall.toFixed(1)} / 10` : 'Unknown'),
      },
      { label: 'Data completeness', get: (p) => `${p.scores.dataCompletenessPct}% disclosed` },
    ],
  },
  {
    title: 'Audio & ANC',
    rows: [
      {
        label: 'Driver',
        get: (p) => `${p.specs.driverSizeMm ? `${p.specs.driverSizeMm} mm, ` : ''}${p.specs.driverType}`,
      },
      {
        label: 'Bluetooth version',
        get: (p) => (p.specs.bluetoothVersion ? `Bluetooth ${p.specs.bluetoothVersion}` : 'Not disclosed'),
      },
      {
        label: 'Codecs',
        get: (p) => (p.specs.codecs ? p.specs.codecs.join(', ') : 'Not disclosed'),
      },
      {
        label: 'ANC (brand claim)',
        get: (p) =>
          p.specs.anc.supported
            ? `${p.specs.anc.type}${p.specs.anc.claimedDb ? ` (up to ${p.specs.anc.claimedDb} dB)` : ''}`
            : 'No',
      },
      { label: 'Transparency mode', get: (p) => p.specs.transparencyNote },
      { label: 'Spatial audio', get: (p) => p.specs.spatialAudioNote },
    ],
  },
  {
    title: 'Calls & Gaming',
    rows: [
      {
        label: 'Mic count',
        get: (p) => (p.specs.mics.count !== null ? `${p.specs.mics.count} mics` : 'Not disclosed'),
      },
      { label: 'Call noise reduction', get: (p) => p.specs.mics.callNoiseReduction },
      { label: 'Gaming mode (brand claim)', get: (p) => p.specs.gaming.note },
    ],
  },
  {
    title: 'Battery & Charging (Brand claims)',
    rows: [
      {
        label: 'Buds (ANC off)',
        get: (p) => (p.specs.battery.budsAncOffHours !== null ? `${p.specs.battery.budsAncOffHours}h` : 'Not disclosed'),
      },
      {
        label: 'Total w/ case (ANC off)',
        get: (p) =>
          p.specs.battery.totalAncOffHours !== null ? `${p.specs.battery.totalAncOffHours}h` : 'Not disclosed',
      },
      {
        label: 'Buds (ANC on)',
        get: (p) =>
          p.specs.battery.budsAncOnHours !== null
            ? `${p.specs.battery.budsAncOnHours}h`
            : p.specs.anc.supported
              ? 'Not disclosed'
              : 'N/A (no ANC)',
      },
      {
        label: 'Total w/ case (ANC on)',
        get: (p) =>
          p.specs.battery.totalAncOnHours !== null
            ? `${p.specs.battery.totalAncOnHours}h`
            : p.specs.anc.supported
              ? 'Not disclosed'
              : 'N/A (no ANC)',
      },
      { label: 'Full charge time', get: (p) => p.specs.charging.chargingTimeText },
      { label: 'Fast charging', get: (p) => p.specs.charging.fastChargeText },
      { label: 'Wireless charging', get: (p) => (p.specs.charging.wirelessCharging ? 'Yes' : 'No') },
    ],
  },
  {
    title: 'Smart Features & Build',
    rows: [
      { label: 'Multipoint', get: (p) => p.specs.multipointNote },
      { label: 'App & EQ', get: (p) => p.specs.appAndEq },
      { label: 'Wear detection', get: (p) => fmtBool(p.specs.wearDetection) },
      { label: 'Controls', get: (p) => p.specs.controls },
      { label: 'Water & dust rating', get: (p) => p.specs.ipRating || 'Not disclosed' },
      { label: 'Weight', get: (p) => p.specs.weightDisplay },
      { label: 'Colours', get: (p) => (p.specs.colours ? p.specs.colours.join(', ') : 'Not disclosed') },
      { label: 'Warranty', get: (p) => p.specs.warranty },
    ],
  },
];
