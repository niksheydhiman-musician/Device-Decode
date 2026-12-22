export type PriceBandId = 'under-2k' | '2k-5k' | '5k-15k' | 'above-15k';

export type EarbudFormStyle = 'stem' | 'stemless' | 'open-fit' | 'blade';

export interface ProductSpecs {
  formFactor: string;
  formStyle: EarbudFormStyle;
  driverSizeMm: number | null;
  driverType: string;
  hasDualDriver: boolean;
  bluetoothVersion: string | null;
  codecs: string[] | null;
  anc: {
    supported: boolean;
    type: string;
    claimedDb: number | null;
    adaptive: boolean;
  };
  transparencyMode: boolean | null;
  transparencyNote: string;
  mics: {
    count: number | null;
    callNoiseReduction: string;
    hasBoneConductionOrVpu: boolean;
  };
  battery: {
    budsAncOffHours: number | null;
    totalAncOffHours: number | null;
    budsAncOnHours: number | null;
    totalAncOnHours: number | null;
    note: string;
  };
  charging: {
    fullChargeMinutes: number | null;
    chargingTimeText: string;
    fastChargeText: string;
    fastChargeMinutesForHours: number | null;
    wirelessCharging: boolean;
  };
  gaming: {
    gamingMode: boolean | null;
    latencyMs: number | null;
    note: string;
  };
  multipoint: boolean | null;
  multipointNote: string;
  appSupport: boolean | null;
  appAndEq: string;
  customEq: boolean | null;
  spatialAudio: boolean | null;
  spatialAudioNote: string;
  wearDetection: boolean | null;
  controls: string;
  ipRating: string | null;
  ipDustRating: number | null;
  ipWaterRating: number | null;
  weightPerBudG: number | null;
  weightCaseG: number | null;
  weightDisplay: string;
  colours: string[] | null;
  warranty: string;
}

export interface EarbudProduct {
  id: string;
  slug: string;
  category: 'earbuds';
  brand: string;
  model: string;
  fullName: string;
  launchDate: string;
  priceInr: number;
  priceDisplay: string;
  mrpInr: number | null;
  priceBand: PriceBandId;
  accentHex: string;
  caseHex: string;
  shortTagline: string;
  needs: Array<'calls' | 'music' | 'gym' | 'gaming' | 'travel' | 'battery'>;
  pros: string[];
  limits: string[];
  whoShouldBuy: string;
  alternatives: string[];
  sourceUrl: string;
  sourceName: string;
  secondarySourceUrl?: string;
  amazonUrl?: string;
  flipkartUrl?: string;
  dateChecked: string;
  specs: ProductSpecs;
}

export type ScoreKey =
  | 'soundFeatures'
  | 'noiseCancellation'
  | 'callFeatures'
  | 'battery'
  | 'comfortAndBuild'
  | 'smartFeatures'
  | 'gaming'
  | 'valueForMoney';

export interface FactorScore {
  key: ScoreKey;
  label: string;
  score: number | null;
  knownMetrics: number;
  totalMetrics: number;
  note: string;
}

export interface ProductScoreCard {
  overall: number | null;
  factors: Record<ScoreKey, FactorScore>;
  knownFactorCount: number;
  dataCompletenessPct: number;
}

export interface ContentArticle {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  category: string;
  publishedDate: string;
  updatedDate: string;
  readingTime: string;
  excerpt: string;
  keyTakeaways: string[];
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
    tip?: string;
  }>;
  relatedSlugs?: string[];
  compareIds?: string[];
}
