import type { ReactNode } from 'react';
import { PackageSearch } from 'lucide-react';
import type { Product } from '../lib/types';
import ProductCard from './ProductCard';
import { useCoupons, useFavorites } from '../hooks/useData';

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card h-[26rem] animate-pulse">
          <div className="h-52 rounded-t-xl bg-[#f0f2f2]" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-1/3 rounded bg-[#eaeded]" />
            <div className="h-4 w-4/5 rounded bg-[#eaeded]" />
            <div className="h-4 w-2/3 rounded bg-[#eaeded]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
      <PackageSearch className="h-10 w-10 text-[#888c8c]" />
      <h3 className="text-lg font-bold text-[#0f1111]">{title}</h3>
      {children && <div className="max-w-md text-sm text-[#565959]">{children}</div>}
    </div>
  );
}

export default function ProductGrid({
  products,
  loading,
  empty,
  ranked = false,
}: {
  products: Product[];
  loading?: boolean;
  empty?: ReactNode;
  ranked?: boolean;
}) {
  const coupons = useCoupons();
  const { ids, toggle } = useFavorites();

  if (loading) return <SkeletonGrid />;
  if (!products.length) return <>{empty ?? <EmptyState title="Sem ofertas para mostrar" />}</>;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard
          key={p.id}
          product={p}
          coupon={coupons[p.id]}
          isFavorite={ids.has(p.id)}
          onToggleFavorite={toggle}
          rank={ranked ? i + 1 : undefined}
        />
      ))}
    </div>
  );
}
