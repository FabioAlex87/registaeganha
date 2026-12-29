import { useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, Copy, ExternalLink, Heart, Lock } from 'lucide-react';
import { trackClick, useCoupons, useFavorites, useProducts } from '../hooks/useData';
import { categoryName } from '../lib/categories';
import { discountPercent, formatPrice } from '../lib/format';
import ProductGrid, { EmptyState, SkeletonGrid } from '../components/ProductGrid';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { friendlyError } from '../lib/firestoreErrors';

export default function ProductDetail() {
  const { id } = useParams();
  const { products, loading } = useProducts();
  const coupons = useCoupons();
  const { ids, toggle } = useFavorites();
  const { user, signIn } = useAuth();
  const toast = useToast();

  const p = products.find((x) => x.id === id);
  const related = useMemo(
    () => (p ? products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4) : []),
    [products, p],
  );

  if (loading) return <SkeletonGrid count={1} />;
  if (!p)
    return (
      <EmptyState title="Oferta não encontrada">
        Esta oferta pode ter expirado. <Link to="/ofertas" className="text-brand-300 underline">Ver ofertas ativas</Link>
      </EmptyState>
    );

  const pct = discountPercent(p);
  const coupon = coupons[p.id];
  const fav = ids.has(p.id);

  return (
    <div className="space-y-12">
      <Link to={`/ofertas?cat=${p.category}`} className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> {categoryName(p.category)}
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="card grid place-items-center bg-white p-8">
          <img src={p.img || '/logo.png'} alt={p.title} className="max-h-[26rem] w-full object-contain" />
        </div>
        <div className="flex flex-col gap-5">
          <span className="text-sm font-medium uppercase tracking-wide text-slate-500">{categoryName(p.category)}</span>
          <h1 className="text-3xl font-extrabold leading-tight text-white">{p.title}</h1>
          <p className="text-slate-300">{p.description}</p>

          <div className="flex items-end gap-3">
            <span className="text-4xl font-extrabold text-white">{formatPrice(p.price)}</span>
            {p.oldPrice && p.oldPrice > p.price && <span className="pb-1 text-lg text-slate-500 line-through">{formatPrice(p.oldPrice)}</span>}
            {pct > 0 && <span className="mb-1 rounded-lg bg-brand-500 px-2 py-1 text-sm font-bold text-white">-{pct}%</span>}
          </div>
          <p className="text-xs text-slate-500">Preço no momento da publicação. Confirma o valor final na Amazon.</p>

          {coupon ? (
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(coupon);
                toast(`Cupão ${coupon} copiado!`);
              }}
              className="flex items-center justify-between rounded-xl border border-dashed border-brand-400/50 bg-brand-500/10 px-4 py-3 text-brand-200 hover:bg-brand-500/20 cursor-pointer"
            >
              <span>
                Cupão: <span className="font-mono font-bold tracking-wider">{coupon}</span>
              </span>
              <Copy className="h-4 w-4" />
            </button>
          ) : (
            !user && (
              <button onClick={() => signIn()} className="flex items-center gap-2 rounded-xl border border-dashed border-white/10 px-4 py-3 text-sm text-slate-400 hover:text-brand-200 cursor-pointer">
                <Lock className="h-4 w-4" /> Entra com Google para veres cupões exclusivos
              </button>
            )
          )}

          <div className="flex flex-wrap gap-3">
            <a href={p.link} target="_blank" rel="nofollow sponsored noopener" onClick={() => trackClick(p.id)} className="btn btn-primary flex-1 px-6 py-3 text-base">
              Ver oferta na Amazon <ExternalLink className="h-4 w-4" />
            </a>
            <button
              onClick={async () => {
                try {
                  const r = await toggle(p.id);
                  if (r !== null) toast(r ? 'Adicionado aos favoritos' : 'Removido dos favoritos', r ? 'success' : 'info');
                } catch (e) {
                  toast(friendlyError(e), 'error');
                }
              }}
              className={`btn px-5 py-3 ${fav ? 'bg-rose-500 text-white' : 'btn-ghost'}`}
              aria-pressed={fav}
            >
              <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} /> {fav ? 'Guardado' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section>
          <h2 className="mb-5 text-2xl font-bold text-white">Ofertas relacionadas</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
