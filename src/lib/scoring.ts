import type { EarbudProduct, FactorScore, ProductScoreCard, ScoreKey } from './types';

export const SCORE_LABELS: Record<ScoreKey, string> = {
  soundFeatures: 'Sound features',
  noiseCancellation: 'Noise cancellation',
  callFeatures: 'Call features',
  battery: 'Battery',
  comfortAndBuild: 'Comfort and build',
  smartFeatures: 'Smart features',
  gaming: 'Gaming',
  valueForMoney: 'Value for money',
};

export const SCORE_WEIGHTS_OVERALL: Record<ScoreKey, number> = {
  soundFeatures: 0.16,
  noiseCancellation: 0.15,
  callFeatures: 0.13,
  battery: 0.14,
  comfortAndBuild: 0.12,
  smartFeatures: 0.10,
  gaming: 0.05,
  valueForMoney: 0.15,
};

export type PriorityKey = 'calls' | 'music' | 'gym' | 'gaming' | 'travel' | 'battery';

export const PRIORITY_LABELS: Record<PriorityKey, string> = {
  calls: 'Calls',
  music: 'Music',
  gym: 'Gym & sweat',
  gaming: 'Gaming',
  travel: 'Travel & ANC',
  battery: 'Battery life',
};

export const PRIORITY_TO_FACTORS: Record<PriorityKey, Partial<Record<ScoreKey, number>>> = {
  calls: { callFeatures: 0.65, noiseCancellation: 0.2, battery: 0.15 },
  music: { soundFeatures: 0.65, noiseCancellation: 0.2, comfortAndBuild: 0.15 },
  gym: { comfortAndBuild: 0.6, battery: 0.2, soundFeatures: 0.2 },
  gaming: { gaming: 0.65, comfortAndBuild: 0.15, battery: 0.2 },
  travel: { noiseCancellation: 0.55, battery: 0.25, comfortAndBuild: 0.2 },
  battery: { battery: 0.75, smartFeatures: 0.1, valueForMoney: 0.15 },
};

function clamp(n: number, min = 0, max = 10): number {
  return Math.max(min, Math.min(max, n));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function avgKnown(items: Array<{ value: number | null; weight: number }>): {
  score: number | null;
  known: number;
  total: number;
} {
  let num = 0;
  let den = 0;
  let known = 0;
  for (const item of items) {
    if (item.value !== null && !Number.isNaN(item.value)) {
      num += clamp(item.value) * item.weight;
      den += item.weight;
      known += 1;
    }
  }
  if (den === 0) return { score: null, known: 0, total: items.length };
  return { score: round1(num / den), known, total: items.length };
}

function scoreCodecs(codecs: string[] | null): number | null {
  if (!codecs || codecs.length === 0) return null;
  const joined = codecs.join(' ').toLowerCase();
  if (joined.includes('lossless')) return 10;
  if (joined.includes('lhdc') || joined.includes('ldac') || joined.includes('ssc-uhq')) return 9.2;
  if (joined.includes('aptx adaptive')) return 8.8;
  if (joined.includes('aptx') || joined.includes('lc3')) return 7.8;
  if (joined.includes('aac')) return 6.2;
  return 5.0;
}

function scoreDriver(product: EarbudProduct): number | null {
  const { driverSizeMm, hasDualDriver, driverType } = product.specs;
  if (driverSizeMm === null && driverType.toLowerCase().includes('not disclosed')) return null;
  let base = 6.2;
  if (driverSizeMm !== null) {
    if (driverSizeMm >= 12) base = 7.4;
    else if (driverSizeMm >= 10) base = 6.9;
    else if (driverSizeMm >= 7) base = 6.6;
    else base = 6.0;
  }
  if (hasDualDriver) base += 2.1;
  const typeLower = driverType.toLowerCase();
  if (typeLower.includes('planar') || typeLower.includes('piezo') || typeLower.includes('trueresponse')) {
    base += 0.8;
  } else if (typeLower.includes('custom') || typeLower.includes('titan') || typeLower.includes('lcp')) {
    base += 0.5;
  }
  return clamp(base);
}

function scoreBluetooth(version: string | null): number | null {
  if (!version) return null;
  const v = parseFloat(version);
  if (Number.isNaN(v)) return null;
  if (v >= 6.0) return 9.6;
  if (v >= 5.4) return 8.6;
  if (v >= 5.3) return 7.6;
  if (v >= 5.2) return 6.6;
  return 5.5;
}

function scoreIpRating(dust: number | null, water: number | null): number | null {
  if (dust === null && water === null) return null;
  const wScore =
    water === null ? null : water >= 7 ? 10 : water >= 5 ? 8.2 : water >= 4 ? 6.5 : 4.5;
  const dScore = dust === null ? 0 : dust >= 5 ? 1.2 : dust >= 4 ? 0.6 : 0;
  if (wScore === null) return null;
  return clamp(wScore + (dust !== null && water < 7 ? dScore * 0.8 : 0));
}

function scoreWeight(weightG: number | null): number | null {
  if (weightG === null) return null;
  if (weightG <= 4.3) return 9.5;
  if (weightG <= 4.8) return 8.8;
  if (weightG <= 5.5) return 7.8;
  if (weightG <= 6.5) return 6.6;
  return 5.6;
}

export function scoreEarbud(product: EarbudProduct): ProductScoreCard {
  const s = product.specs;

  // 1. Sound features
  const soundRes = avgKnown([
    { value: scoreCodecs(s.codecs), weight: 0.42 },
    { value: scoreDriver(product), weight: 0.28 },
    { value: s.customEq === null ? null : s.customEq ? 8.5 : 5.0, weight: 0.16 },
    { value: s.spatialAudio === null ? null : s.spatialAudio ? 8.6 : 5.0, weight: 0.14 },
  ]);

  // 2. Noise cancellation
  const ancRes = s.anc.supported
    ? avgKnown([
        { value: 6.5, weight: 0.30 },
        {
          value:
            s.anc.claimedDb !== null
              ? clamp(3.5 + ((s.anc.claimedDb - 25) / 30) * 6.5, 4.0, 10)
              : null,
          weight: 0.32,
        },
        { value: s.anc.adaptive ? 9.4 : 6.4, weight: 0.20 },
        { value: s.transparencyMode === null ? null : s.transparencyMode ? 8.6 : 4.0, weight: 0.18 },
      ])
    : { score: 2.0, known: 1, total: 1 };

  // 3. Call features
  const callText = s.mics.callNoiseReduction.toLowerCase();
  const encBonus = callText.includes('not disclosed')
    ? null
    : callText.includes('bone') || callText.includes('vpu') || callText.includes('super wideband') || callText.includes('voice isolation')
      ? 9.5
      : callText.includes('wind') || callText.includes('ai') || callText.includes('clear voice') || callText.includes('dnn')
        ? 8.2
        : 6.5;
  const micScore =
    s.mics.count === null
      ? null
      : s.mics.count >= 8
        ? 10
        : s.mics.count >= 6
          ? 8.8
          : s.mics.count >= 4
            ? 7.0
            : s.mics.count >= 3
              ? 6.2
              : 5.0;
  const callRes = avgKnown([
    { value: micScore, weight: 0.45 },
    { value: encBonus, weight: 0.40 },
    { value: s.mics.hasBoneConductionOrVpu ? 10 : null, weight: 0.15 },
  ]);

  // 4. Battery
  const batBudOff =
    s.battery.budsAncOffHours === null
      ? null
      : clamp((s.battery.budsAncOffHours / 14) * 10, 3.0, 10);
  const batTotalOff =
    s.battery.totalAncOffHours === null
      ? null
      : clamp((s.battery.totalAncOffHours / 60) * 10, 3.0, 10);
  const batBudOn =
    s.battery.budsAncOnHours === null
      ? null
      : clamp((s.battery.budsAncOnHours / 10) * 10, 3.5, 10);
  const batTotalOn =
    s.battery.totalAncOnHours === null
      ? null
      : clamp((s.battery.totalAncOnHours / 36) * 10, 3.5, 10);
  const fastScore =
    s.charging.fastChargeMinutesForHours === null
      ? null
      : clamp(4 + s.charging.fastChargeMinutesForHours * 1.1, 5.0, 10);
  const batRes = avgKnown([
    { value: batBudOff, weight: 0.25 },
    { value: batTotalOff, weight: 0.25 },
    { value: batBudOn, weight: 0.20 },
    { value: batTotalOn, weight: 0.18 },
    { value: fastScore, weight: 0.12 },
  ]);

  // 5. Comfort and build
  const buildRes = avgKnown([
    { value: scoreIpRating(s.ipDustRating, s.ipWaterRating), weight: 0.45 },
    { value: scoreWeight(s.weightPerBudG), weight: 0.35 },
    { value: s.charging.wirelessCharging ? 9.0 : 5.5, weight: 0.10 },
    {
      value: s.warranty.toLowerCase().includes('replaceable') ? 10 : s.warranty.toLowerCase().includes('15') || s.warranty.toLowerCase().includes('6 month') ? 8.2 : 7.0,
      weight: 0.10,
    },
  ]);

  // 6. Smart features
  const smartRes = avgKnown([
    { value: scoreBluetooth(s.bluetoothVersion), weight: 0.25 },
    { value: s.multipoint === null ? null : s.multipoint ? 9.0 : 4.0, weight: 0.25 },
    { value: s.appSupport === null ? null : s.appSupport ? 8.8 : 4.0, weight: 0.20 },
    { value: s.wearDetection === null ? null : s.wearDetection ? 9.0 : 4.5, weight: 0.15 },
    { value: s.charging.wirelessCharging ? 9.5 : 4.5, weight: 0.15 },
  ]);

  // 7. Gaming
  const latencyScore =
    s.gaming.latencyMs === null
      ? null
      : s.gaming.latencyMs <= 45
        ? 9.6
        : s.gaming.latencyMs <= 50
          ? 8.9
          : s.gaming.latencyMs <= 60
            ? 8.0
            : 6.5;
  const gamingRes = avgKnown([
    { value: latencyScore, weight: 0.55 },
    { value: s.gaming.gamingMode === null ? null : s.gaming.gamingMode ? 8.2 : 4.0, weight: 0.30 },
    { value: scoreBluetooth(s.bluetoothVersion), weight: 0.15 },
  ]);

  // Temporary capability average (excluding value) to compute Value for Money
  const capItems: Array<{ value: number | null; weight: number }> = [
    { value: soundRes.score, weight: 0.20 },
    { value: ancRes.score, weight: 0.20 },
    { value: callRes.score, weight: 0.16 },
    { value: batRes.score, weight: 0.16 },
    { value: buildRes.score, weight: 0.14 },
    { value: smartRes.score, weight: 0.10 },
    { value: gamingRes.score, weight: 0.04 },
  ];
  const capAvg = avgKnown(capItems).score ?? 6.0;

  // 8. Value for money (compares capability score against a logarithmic INR price expectation curve)
  // Expected baseline: ~5.6 at ₹1,200, ~6.8 at ₹3,500, ~7.6 at ₹8,000, ~8.4 at ₹25,000
  const expectedScore = clamp(5.3 + Math.log10(Math.max(product.priceInr, 1000) / 1000) * 2.15, 5.2, 8.8);
  const vfmScore = round1(clamp(6.8 + (capAvg - expectedScore) * 1.65, 3.0, 10.0));

  const factors: Record<ScoreKey, FactorScore> = {
    soundFeatures: {
      key: 'soundFeatures',
      label: SCORE_LABELS.soundFeatures,
      score: soundRes.score,
      knownMetrics: soundRes.known,
      totalMetrics: soundRes.total,
      note: 'Based on codecs, driver setup, EQ options, and spatial audio support.',
    },
    noiseCancellation: {
      key: 'noiseCancellation',
      label: SCORE_LABELS.noiseCancellation,
      score: ancRes.score,
      knownMetrics: ancRes.known,
      totalMetrics: ancRes.total,
      note: 'Based on ANC support, brand-claimed dB (when disclosed), adaptive mode, and transparency.',
    },
    callFeatures: {
      key: 'callFeatures',
      label: SCORE_LABELS.callFeatures,
      score: callRes.score,
      knownMetrics: callRes.known,
      totalMetrics: callRes.total,
      note: 'Based on mic count and disclosed call noise reduction hardware or AI processing.',
    },
    battery: {
      key: 'battery',
      label: SCORE_LABELS.battery,
      score: batRes.score,
      knownMetrics: batRes.known,
      totalMetrics: batRes.total,
      note: 'Based on brand-claimed bud and total playback (ANC off and on) plus fast charge.',
    },
    comfortAndBuild: {
      key: 'comfortAndBuild',
      label: SCORE_LABELS.comfortAndBuild,
      score: buildRes.score,
      knownMetrics: buildRes.known,
      totalMetrics: buildRes.total,
      note: 'Based on IP dust/water rating, earbud weight, build extras, and warranty terms.',
    },
    smartFeatures: {
      key: 'smartFeatures',
      label: SCORE_LABELS.smartFeatures,
      score: smartRes.score,
      knownMetrics: smartRes.known,
      totalMetrics: smartRes.total,
      note: 'Based on Bluetooth version, multipoint, companion app, wear detection, and wireless charging.',
    },
    gaming: {
      key: 'gaming',
      label: SCORE_LABELS.gaming,
      score: gamingRes.score,
      knownMetrics: gamingRes.known,
      totalMetrics: gamingRes.total,
      note: 'Based on brand-claimed latency (ms), gaming mode, and Bluetooth version.',
    },
    valueForMoney: {
      key: 'valueForMoney',
      label: SCORE_LABELS.valueForMoney,
      score: vfmScore,
      knownMetrics: 1,
      totalMetrics: 1,
      note: 'Compares disclosed feature capability against what buyers typically get at the same INR price.',
    },
  };

  let overallNum = 0;
  let overallDen = 0;
  let knownFactors = 0;
  let knownMetricSum = 0;
  let totalMetricSum = 0;

  (Object.keys(SCORE_WEIGHTS_OVERALL) as ScoreKey[]).forEach((k) => {
    const f = factors[k];
    knownMetricSum += f.knownMetrics;
    totalMetricSum += f.totalMetrics;
    if (f.score !== null) {
      overallNum += f.score * SCORE_WEIGHTS_OVERALL[k];
      overallDen += SCORE_WEIGHTS_OVERALL[k];
      knownFactors += 1;
    }
  });

  return {
    overall: overallDen > 0 ? round1(overallNum / overallDen) : null,
    factors,
    knownFactorCount: knownFactors,
    dataCompletenessPct: totalMetricSum > 0 ? Math.round((knownMetricSum / totalMetricSum) * 100) : 0,
  };
}
