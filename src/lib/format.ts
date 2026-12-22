import type { PriceBandId } from './types';

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const PRICE_BAND_LABELS: Record<PriceBandId, string> = {
  'under-2k': 'Under ₹2,000',
  '2k-5k': '₹2,000 to ₹5,000',
  '5k-15k': '₹5,000 to ₹15,000',
  'above-15k': 'Above ₹15,000',
};

export function formatDateReadable(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function formatBool(value: boolean | null, yesText = 'Yes', noText = 'No'): string {
  if (value === null) return 'Not disclosed';
  return value ? yesText : noText;
}

export function formatScore(score: number | null): string {
  if (score === null) return 'Unknown';
  return score.toFixed(1);
}

export function getIpBadge(ipRating: string | null): string {
  if (!ipRating) return 'Not disclosed';
  return ipRating;
}

export function isValidBuyUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  return /^https?:\/\/\S+/i.test(trimmed);
}

