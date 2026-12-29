import type { Product, SiteSettings } from './types';
import { discountPercent } from './format';

/** Extracts a 10-character Amazon ASIN from a URL or bare ASIN string. */
export function extractAsin(input: string): string | null {
  const trimmed = input.trim();
  if (/^[A-Z0-9]{10}$/i.test(trimmed)) return trimmed.toUpperCase();
  const match = trimmed.match(/(?:\/dp\/|\/gp\/product\/|\/product\/|\/ASIN\/)([A-Z0-9]{10})/i);
  return match ? match[1].toUpperCase() : null;
}

/** Builds a clean Amazon affiliate URL from an ASIN. */
export function buildAffiliateUrlFromAsin(asin: string, settings: SiteSettings): string {
  const cleanDomain = settings.affiliateDomain.replace(/^https?:\/\//, '').replace(/\/+$/, '') || 'amazon.es';
  const tag = settings.affiliateTag.trim();
  const base = `https://www.${cleanDomain}/dp/${asin.toUpperCase()}`;
  return tag ? `${base}?tag=${encodeURIComponent(tag)}` : base;
}

/** Applies the configured affiliate tag to any standard Amazon product URL. */
export function applyAffiliateTag(rawUrl: string, settings: SiteSettings): string {
  const tag = settings.affiliateTag.trim();
  if (!tag) return rawUrl;
  try {
    const url = new URL(rawUrl);
    if (!/(^|\.)amazon\./i.test(url.hostname)) return rawUrl;
    url.searchParams.set('tag', tag);
    return url.toString();
  } catch {
    return rawUrl;
  }
}

/** Composite score used to automatically rank best-selling offers per category. */
export function bestSellerScore(p: Product): number {
  const clicks = p.clicks ?? 0;
  const disc = discountPercent(p);
  const pop = p.isPopular ? 20 : 0;
  const excl = p.exclusive ? 10 : 0;
  return clicks * 5 + disc * 1.5 + pop + excl;
}

/** Returns top products grouped automatically by category (ranked by bestSellerScore). */
export function getBestSellersByCategory(products: Product[], maxPerCategory = 4): Record<string, Product[]> {
  const grouped: Record<string, Product[]> = {};
  for (const p of products) {
    if (!p.active) continue;
    (grouped[p.category] ??= []).push(p);
  }
  for (const cat of Object.keys(grouped)) {
    grouped[cat] = grouped[cat].sort((a, b) => bestSellerScore(b) - bestSellerScore(a)).slice(0, maxPerCategory);
  }
  return grouped;
}
