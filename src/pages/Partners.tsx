import { useMemo, useState } from 'react';
import { Copy, ExternalLink } from 'lucide-react';
import { usePartners } from '../hooks/useData';
import { PARTNER_CATEGORIES } from '../lib/categories';
import { useToast } from '../context/ToastContext';
import { EmptyState, SkeletonGrid } from '../components/ProductGrid';

export default function Partners() {
  const { partners, loading } = usePartners();
  const [cat, setCat] = useState('todos');
  const toast = useToast();

  const filtered = useMemo(
    () => (cat === 'todos' ? partners : partners.filter((p) => p.category === cat)),
    [partners, cat],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Parceiros recomendados</h1>
        <p className="mt-1 text-slate-400">
          Links de afiliado que realmente uso e recomendo. Sem custo extra para ti.
        </p>
      </div>

      <div className="card border-brand-500/20 bg-brand-500/5 p-4 text-sm text-slate-300">
        <strong className="text-brand-300">Transparência:</strong> alguns links são de afiliado. Posso receber uma comissão se te registares através deles, sem qualquer custo adicional.
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <button onClick={() => setCat('todos')} className={`chip ${cat === 'todos' ? 'chip-active' : ''}`}>
          Todos
        </button>
        {PARTNER_CATEGORIES.map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} className={`chip ${cat === c.id ? 'chip-active' : ''}`}>
            {c.name}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : !filtered.length ? (
        <EmptyState title="Sem parceiros nesta categoria" />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article key={p.id} className="card flex flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {p.img ? (
                    <img src={p.img} alt={p.name} className="h-10 w-10 rounded-xl bg-white object-contain p-1" />
                  ) : (
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/15 font-extrabold text-brand-300">
                      {p.name[0]}
                    </div>
                  )}
                  <div>
                    <h2 className="font-bold text-white">{p.name}</h2>
                    <span className="text-xs font-medium text-brand-300">{p.badge}</span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-300">{p.description}</p>

              {p.features?.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {p.features.map((f) => (
                    <li key={f} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300">
                      {f}
                    </li>
                  ))}
                </ul>
              )}

              {p.note && <p className="text-xs text-amber-300">{p.note}</p>}

              <div className="mt-auto flex gap-2">
                <a href={p.url} target="_blank" rel="nofollow sponsored noopener" className="btn btn-primary flex-1">
                  {p.cta} <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  className="btn btn-ghost px-3"
                  aria-label={`Copiar link de ${p.name}`}
                  onClick={async () => {
                    await navigator.clipboard.writeText(p.url);
                    toast(`Link de ${p.name} copiado!`);
                  }}
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
