import type { ReactNode } from 'react';
import { PackageSearch } from 'lucide-react';
import type { Product } from '../lib/types';
import ProductCard from './ProductCard';
import { useCoupons, useFavorites } from '../hooks/useData';

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card h-[26rem] animate-pulse">
          <div className="h-52 rounded-t-2xl bg-white/5" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-1/3 rounded bg-white/5" />
            <div className="h-4 w-4/5 rounded bg-white/10" />
            <div className="h-4 w-2/3 rounded bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
      <PackageSearch className="h-10 w-10 text-slate-500" />
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {children && <div className="max-w-md text-sm text-slate-400">{children}</div>}
    </div>
  );
}

export default function ProductGrid({ products, loading, empty }: { products: Product[]; loading?: boolean; empty?: ReactNode }) {
  const coupons = useCoupons();
  const { ids, toggle } = useFavorites();

  if (loading) return <SkeletonGrid />;
  if (!products.length) return <>{empty ?? <EmptyState title="Sem ofertas para mostrar" />}</>;

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} coupon={coupons[p.id]} isFavorite={ids.has(p.id)} onToggleFavorite={toggle} />
      ))}
    </div>
  );
}
