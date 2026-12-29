import { useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, Copy, ExternalLink, Heart, Lock } from 'lucide-react';
import { trackClick, useCoupons, useFavorites, useProducts, useSettings } from '../hooks/useData';
import { categoryName } from '../lib/categories';
import { discountPercent, formatPrice } from '../lib/format';
import { applyAffiliateTag } from '../lib/affiliate';
import ProductGrid, { EmptyState, SkeletonGrid } from '../components/ProductGrid';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProductDetail() {
  const { id } = useParams();
  const { products, loading } = useProducts();
  const coupons = useCoupons();
  const settings = useSettings();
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
        Esta oferta pode ter expirado. <Link to="/ofertas" className="text-[#007185] underline">Ver ofertas ativas</Link>
      </EmptyState>
    );

  const pct = discountPercent(p);
  const coupon = coupons[p.id];
  const fav = ids.has(p.id);
  const href = settings.autoApplyAffiliateTag ? applyAffiliateTag(p.link, settings) : p.link;

  return (
    <div className="space-y-10">
      <Link to={`/ofertas?cat=${p.category}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#007185] hover:text-[#c45500] hover:underline">
        <ArrowLeft className="h-4 w-4" /> {categoryName(p.category)}
      </Link>

      <div className="card grid gap-8 p-6 lg:grid-cols-2 lg:p-8">
        <div className="grid place-items-center rounded-xl border border-[#eaeded] bg-white p-6">
          <img src={p.img || `${import.meta.env.BASE_URL}logo.png`} alt={p.title} className="max-h-[24rem] w-full object-contain" />
        </div>
        <div className="flex flex-col gap-4">
          <span className="text-xs font-bold uppercase tracking-wide text-[#007185]">{categoryName(p.category)}</span>
          <h1 className="text-2xl font-extrabold leading-tight text-[#0f1111] sm:text-3xl">{p.title}</h1>
          <p className="text-sm leading-relaxed text-[#333333]">{p.description}</p>

          <div className="flex items-baseline gap-3 border-y border-[#eaeded] py-4">
            {pct > 0 && <span className="rounded bg-[#cc0c39] px-2 py-1 text-sm font-bold text-white">-{pct}%</span>}
            <span className="text-4xl font-extrabold text-[#0f1111]">{formatPrice(p.price)}</span>
            {p.oldPrice && p.oldPrice > p.price && <span className="text-base text-[#565959] line-through">{formatPrice(p.oldPrice)}</span>}
          </div>
          <p className="text-xs text-[#565959]">Preço indicativo. Confirma o valor final na Amazon.</p>

          {coupon ? (
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(coupon);
                toast(`Cupão ${coupon} copiado!`);
              }}
              className="flex items-center justify-between rounded-lg border border-dashed border-[#007600]/60 bg-[#e6f4ea] px-4 py-3 text-[#007600] hover:bg-[#d5ebd9] cursor-pointer"
            >
              <span>
                Cupão: <span className="font-mono font-bold tracking-wider">{coupon}</span>
              </span>
              <Copy className="h-4 w-4" />
            </button>
          ) : (
            !user && (
              <button onClick={() => signIn()} className="flex items-center gap-2 rounded-lg border border-dashed border-[#d5d9d9] bg-[#f7fafa] px-4 py-3 text-sm text-[#565959] hover:border-[#007185] hover:text-[#007185] cursor-pointer">
                <Lock className="h-4 w-4" /> Entra em modo Demo para veres cupões exclusivos
              </button>
            )
          )}

          <div className="mt-2 flex flex-wrap gap-3">
            <a href={href} target="_blank" rel="nofollow sponsored noopener" onClick={() => trackClick(p.id)} className="btn btn-primary flex-1 px-6 py-3 text-base">
              Ver oferta na Amazon <ExternalLink className="h-4 w-4" />
            </a>
            <button
              onClick={async () => {
                const r = await toggle(p.id);
                if (r !== null) toast(r ? 'Adicionado aos favoritos' : 'Removido dos favoritos', r ? 'success' : 'info');
              }}
              className={`btn px-5 py-3 ${fav ? 'border border-[#cc0c39] bg-[#cc0c39] text-white' : 'btn-ghost'}`}
              aria-pressed={fav}
            >
              <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} /> {fav ? 'Guardado' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-[#0f1111]">Ofertas relacionadas</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
