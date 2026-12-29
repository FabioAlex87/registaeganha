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
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold text-[#0f1111]">Parceiros recomendados</h1>
        <p className="mt-1 text-sm text-[#565959]">Links de afiliado que uso e recomendo. Sem custo extra para ti.</p>
      </div>

      <div className="card border-[#ffd699] bg-[#fff4e5] p-4 text-sm text-[#663c00]">
        <strong>Transparência:</strong> alguns links são de afiliado. Posso receber uma comissão se te registares através deles, sem qualquer custo adicional.
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button onClick={() => setCat('todos')} className={`chip ${cat === 'todos' ? 'chip-active' : ''}`}>Todos</button>
        {PARTNER_CATEGORIES.map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} className={`chip ${cat === c.id ? 'chip-active' : ''}`}>{c.name}</button>
        ))}
      </div>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : !filtered.length ? (
        <EmptyState title="Sem parceiros nesta categoria" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article key={p.id} className="card flex flex-col gap-3 p-5">
              <div className="flex items-center gap-3">
                {p.img ? (
                  <img
                    src={p.img.startsWith('/') ? `${import.meta.env.BASE_URL}${p.img.slice(1)}` : p.img}
                    alt={p.name}
                    className="h-10 w-10 rounded-lg border border-[#eaeded] bg-white object-contain p-1"
                  />
                ) : (
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#232f3e] font-extrabold text-[#febd69]">
                    {p.name[0]}
                  </div>
                )}
                <div>
                  <h2 className="font-bold text-[#0f1111]">{p.name}</h2>
                  <span className="text-xs font-semibold text-[#007185]">{p.badge}</span>
                </div>
              </div>
              <p className="text-sm text-[#333333]">{p.description}</p>
              {p.features?.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {p.features.map((f) => (
                    <li key={f} className="rounded border border-[#d5d9d9] bg-[#f7fafa] px-2 py-0.5 text-xs text-[#565959]">{f}</li>
                  ))}
                </ul>
              )}
              {p.note && <p className="text-xs font-medium text-[#c45500]">{p.note}</p>}
              <div className="mt-auto flex gap-2 pt-1">
                <a href={p.url} target="_blank" rel="nofollow sponsored noopener" className="btn btn-primary flex-1">
                  {p.cta} <ExternalLink className="h-3.5 w-3.5" />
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
