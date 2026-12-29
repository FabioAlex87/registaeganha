import type { Product, SortKey } from './types';

const eur = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });

export const formatPrice = (n: number | null | undefined) => (n == null ? '' : eur.format(n));

export function discountPercent(p: Pick<Product, 'price' | 'oldPrice'>): number {
  if (!p.oldPrice || p.oldPrice <= p.price) return 0;
  return Math.round((1 - p.price / p.oldPrice) * 100);
}

export function sortProducts(products: Product[], key: SortKey): Product[] {
  const items = [...products];
  const ts = (p: Product) => p.createdAt?.toMillis?.() ?? 0;
  switch (key) {
    case 'clicks':
      return items.sort((a, b) => (b.clicks ?? 0) - (a.clicks ?? 0));
    case 'discount':
      return items.sort((a, b) => discountPercent(b) - discountPercent(a));
    case 'price-asc':
      return items.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return items.sort((a, b) => b.price - a.price);
    case 'recent':
      return items.sort((a, b) => ts(b) - ts(a));
    case 'alpha':
      return items.sort((a, b) => a.title.localeCompare(b.title, 'pt'));
    default:
      return items.sort((a, b) => Number(b.isPopular) - Number(a.isPopular) || ts(b) - ts(a));
  }
}

export function matchesSearch(p: Product, q: string): boolean {
  if (!q) return true;
  const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const needle = norm(q.trim());
  return norm(`${p.title} ${p.description} ${p.category}`).includes(needle);
}

export function formatDate(ts?: { toDate: () => Date }): string {
  if (!ts?.toDate) return '—';
  return ts.toDate().toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' });
}
