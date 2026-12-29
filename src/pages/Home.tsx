import { useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowRight, BadgePercent, Heart, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { useProducts } from '../hooks/useData';
import { sortProducts } from '../lib/format';
import { CATEGORIES } from '../lib/categories';
import ProductGrid from '../components/ProductGrid';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { products, loading } = useProducts();
  const { user, signIn } = useAuth();

  const popular = useMemo(() => sortProducts(products.filter((p) => p.isPopular), 'featured').slice(0, 8), [products]);
  const mostClicked = useMemo(
    () => sortProducts(products.filter((p) => (p.clicks ?? 0) > 0), 'clicks').slice(0, 4),
    [products],
  );
  const latest = useMemo(() => sortProducts(products, 'recent').slice(0, 4), [products]);
  const usedCats = useMemo(() => new Set(products.map((p) => p.category)), [products]);

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-ink-800 via-ink-900 to-ink-950 px-6 py-14 sm:px-12">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-300">
            <Sparkles className="h-3.5 w-3.5" /> Ofertas verificadas todos os dias
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            Poupa mais na Amazon com <span className="bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">cupões reais</span>.
          </h1>
          <p className="mt-4 text-lg text-slate-400">
            Descontos escolhidos a dedo para Portugal. Cria conta grátis para guardar favoritos e desbloquear cupões exclusivos.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/ofertas" className="btn btn-primary px-6 py-3 text-base">
              Ver todas as ofertas <ArrowRight className="h-4 w-4" />
            </Link>
            {!user && (
              <button onClick={() => signIn()} className="btn btn-ghost px-6 py-3 text-base">
                Criar conta grátis
              </button>
            )}
          </div>
          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 text-center">
            {[
              { k: products.length || '—', v: 'ofertas ativas' },
              { k: usedCats.size || '—', v: 'categorias' },
              { k: '100%', v: 'grátis' },
            ].map((s) => (
              <div key={s.v} className="rounded-2xl border border-white/5 bg-white/[0.03] px-3 py-3">
                <dt className="text-2xl font-extrabold text-white">{s.k}</dt>
                <dd className="text-xs text-slate-400">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Categories */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-white">Explorar por categoria</h2>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
          {CATEGORIES.map((c) => (
            <Link key={c.id} to={`/ofertas?cat=${c.id}`} className={`chip ${usedCats.has(c.id) ? '' : 'opacity-60'}`}>
              <span>{c.emoji}</span> {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Popular */}
      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
              <BadgePercent className="h-6 w-6 text-brand-400" /> Em destaque
            </h2>
            <p className="text-sm text-slate-400">As ofertas que estamos a recomendar agora.</p>
          </div>
          <Link to="/ofertas" className="hidden text-sm font-semibold text-brand-300 hover:text-brand-200 sm:block">
            Ver tudo →
          </Link>
        </div>
        <ProductGrid products={popular} loading={loading} />
      </section>

      {mostClicked.length > 0 && (
        <section>
          <h2 className="mb-5 flex items-center gap-2 text-2xl font-bold text-white">
            <TrendingUp className="h-6 w-6 text-emerald-400" /> Mais clicados
          </h2>
          <ProductGrid products={mostClicked} />
        </section>
      )}

      <section>
        <h2 className="mb-5 text-2xl font-bold text-white">Acabados de chegar</h2>
        <ProductGrid products={latest} loading={loading} />
      </section>

      {/* Benefits */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          { icon: ShieldCheck, t: 'Verificado manualmente', d: 'Cada oferta é revista antes de ser publicada.' },
          { icon: Heart, t: 'Guarda favoritos', d: 'Cria conta com Google e acompanha as tuas ofertas.' },
          { icon: Sparkles, t: 'Cupões exclusivos', d: 'Membros registados veem códigos de desconto extra.' },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="card p-6">
            <Icon className="h-7 w-7 text-brand-400" />
            <h3 className="mt-3 font-semibold text-white">{t}</h3>
            <p className="mt-1 text-sm text-slate-400">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
