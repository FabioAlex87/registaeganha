import { useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowRight, BadgePercent, Heart, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { useProducts } from '../hooks/useData';
import { sortProducts } from '../lib/format';
import { bestSellerScore, getBestSellersByCategory } from '../lib/affiliate';
import { CATEGORIES, categoryName } from '../lib/categories';
import ProductGrid from '../components/ProductGrid';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { products, loading } = useProducts();
  const { user, signIn } = useAuth();

  const bestSellersGlobal = useMemo(
    () => [...products].sort((a, b) => bestSellerScore(b) - bestSellerScore(a)).slice(0, 8),
    [products],
  );
  const byCategory = useMemo(() => getBestSellersByCategory(products, 4), [products]);
  const rankedCategories = useMemo(
    () => Object.keys(byCategory).sort((a, b) => (byCategory[b]?.length ?? 0) - (byCategory[a]?.length ?? 0)),
    [byCategory],
  );
  const biggestDiscounts = useMemo(() => sortProducts(products, 'discount').slice(0, 4), [products]);
  const usedCats = useMemo(() => new Set(products.map((p) => p.category)), [products]);

  return (
    <div className="space-y-8">
      {/* Amazon-style hero banner */}
      <section className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#131921] via-[#232f3e] to-[#37475a] px-6 py-10 text-white shadow-sm sm:px-10 sm:py-12">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded bg-[#ff9900] px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-[#131921]">
            <Trophy className="h-3.5 w-3.5" /> Mais vendidos Amazon
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
            As melhores ofertas em <span className="text-[#febd69]">Descontos Prime PT</span>
          </h1>
          <p className="mt-3 text-base text-slate-200 sm:text-lg">
            Ranking automático dos produtos mais vendidos por categoria, descontos verificados e cupões exclusivos — com os teus links de afiliado.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/ofertas" className="btn btn-primary px-6 py-2.5 text-sm">
              Explorar ofertas <ArrowRight className="h-4 w-4" />
            </Link>
            {!user && (
              <button onClick={() => signIn()} className="btn btn-cta px-6 py-2.5 text-sm">
                Entrar (Demo)
              </button>
            )}
          </div>
          <dl className="mt-8 grid max-w-md grid-cols-3 gap-3 text-center">
            {[
              { k: products.length || '—', v: 'ofertas ativas' },
              { k: usedCats.size || '—', v: 'categorias' },
              { k: 'Auto', v: 'ranking por cliques' },
            ].map((s) => (
              <div key={s.v} className="rounded-lg border border-white/10 bg-white/5 px-2 py-2.5">
                <dt className="text-xl font-extrabold text-[#febd69]">{s.k}</dt>
                <dd className="text-[11px] text-slate-300">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Categories strip */}
      <section className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0f1111]">Categorias</h2>
          <Link to="/ofertas" className="text-xs font-semibold text-[#007185] hover:text-[#c45500] hover:underline">
            Ver todas →
          </Link>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <Link key={c.id} to={`/ofertas?cat=${c.id}`} className={`chip ${usedCats.has(c.id) ? '' : 'opacity-60'}`}>
              <span>{c.emoji}</span> {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Top overall best-sellers */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#0f1111]">
              <Trophy className="h-6 w-6 text-[#e67a00]" /> Top Mais Vendidos
            </h2>
            <p className="text-sm text-[#565959]">Ordenado automaticamente por cliques, desconto e destaque.</p>
          </div>
          <Link to="/ofertas?sort=clicks" className="hidden text-sm font-semibold text-[#007185] hover:text-[#c45500] hover:underline sm:block">
            Ver ranking completo →
          </Link>
        </div>
        <ProductGrid products={bestSellersGlobal} loading={loading} ranked />
      </section>

      {/* Biggest discounts */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#0f1111]">
            <BadgePercent className="h-6 w-6 text-[#cc0c39]" /> Maiores descontos
          </h2>
          <Link to="/ofertas?sort=discount" className="hidden text-sm font-semibold text-[#007185] hover:text-[#c45500] hover:underline sm:block">
            Ver mais descontos →
          </Link>
        </div>
        <ProductGrid products={biggestDiscounts} loading={loading} />
      </section>

      {/* Automatic best-sellers per category */}
      {rankedCategories.slice(0, 4).map((cat) => (
        <section key={cat} className="space-y-4">
          <div className="flex items-end justify-between border-b border-[#d5d9d9] pb-2">
            <h2 className="text-xl font-extrabold text-[#0f1111]">
              Mais vendidos em <span className="text-[#007185]">{categoryName(cat)}</span>
            </h2>
            <Link to={`/ofertas?cat=${cat}`} className="text-xs font-semibold text-[#007185] hover:text-[#c45500] hover:underline">
              Ver categoria →
            </Link>
          </div>
          <ProductGrid products={byCategory[cat]} ranked />
        </section>
      ))}

      {/* Benefits */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          { icon: ShieldCheck, t: 'Links de afiliado automáticos', d: 'Configura a tua tag uma vez e aplica-a a todos os links Amazon.' },
          { icon: Heart, t: 'Favoritos locais', d: 'Guarda as ofertas que queres acompanhar no teu navegador.' },
          { icon: Sparkles, t: 'Ranking inteligente', d: 'Os mais clicados e com maior desconto sobem automaticamente.' },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="card p-5">
            <Icon className="h-6 w-6 text-[#e67a00]" />
            <h3 className="mt-2 font-bold text-[#0f1111]">{t}</h3>
            <p className="mt-1 text-sm text-[#565959]">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
