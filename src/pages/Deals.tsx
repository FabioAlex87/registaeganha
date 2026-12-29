import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Search, X } from 'lucide-react';
import { useProducts } from '../hooks/useData';
import { matchesSearch, sortProducts } from '../lib/format';
import { CATEGORIES, categoryName } from '../lib/categories';
import type { SortKey } from '../lib/types';
import ProductGrid, { EmptyState } from '../components/ProductGrid';

const SORTS: { id: SortKey; label: string }[] = [
  { id: 'clicks', label: 'Mais vendidos (cliques)' },
  { id: 'featured', label: 'Em destaque' },
  { id: 'recent', label: 'Mais recentes' },
  { id: 'discount', label: 'Maior desconto' },
  { id: 'price-asc', label: 'Preço mais baixo' },
  { id: 'price-desc', label: 'Preço mais alto' },
  { id: 'alpha', label: 'A–Z' },
];

export default function Deals() {
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') || 'todos';
  const q = params.get('q') || '';
  const sort = (params.get('sort') as SortKey) || 'clicks';
  const { products, loading, error } = useProducts();

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'todos' || (key === 'sort' && value === 'clicks')) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    products.forEach((p) => (m[p.category] = (m[p.category] || 0) + 1));
    return m;
  }, [products]);

  const filtered = useMemo(
    () => sortProducts(products.filter((p) => (cat === 'todos' || p.category === cat) && matchesSearch(p, q)), sort),
    [products, cat, q, sort],
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold text-[#0f1111]">
          {cat === 'todos' ? 'Todas as ofertas' : `Mais vendidos em ${categoryName(cat)}`}
        </h1>
        <p className="mt-1 text-sm text-[#565959]">
          {loading ? 'A carregar…' : `${filtered.length} oferta${filtered.length === 1 ? '' : 's'} encontrada${filtered.length === 1 ? '' : 's'}`}
        </p>
      </div>

      <div className="card flex flex-col gap-3 p-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Pesquisar</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#565959]" />
          <input value={q} onChange={(e) => update('q', e.target.value)} placeholder="Pesquisar por produto, marca…" className="input pl-9 pr-9" />
          {q && (
            <button onClick={() => update('q', null)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#565959] hover:text-[#0f1111] cursor-pointer" aria-label="Limpar pesquisa">
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
        <label className="flex items-center gap-2 text-sm text-[#565959]">
          Ordenar
          <select value={sort} onChange={(e) => update('sort', e.target.value)} className="input w-auto">
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button onClick={() => update('cat', null)} className={`chip ${cat === 'todos' ? 'chip-active' : ''}`}>
          Todas <span className="text-xs opacity-60">{products.length}</span>
        </button>
        {CATEGORIES.filter((c) => counts[c.id] || c.id === cat).map((c) => (
          <button key={c.id} onClick={() => update('cat', c.id)} className={`chip ${cat === c.id ? 'chip-active' : ''}`}>
            {c.emoji} {c.name} <span className="text-xs opacity-60">{counts[c.id] || 0}</span>
          </button>
        ))}
      </div>

      {error && <div role="alert" className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">Não foi possível carregar as ofertas.</div>}

      <ProductGrid
        products={filtered}
        loading={loading}
        ranked={sort === 'clicks'}
        empty={
          <EmptyState title="Nenhuma oferta encontrada">
            Experimenta outra categoria ou limpa a pesquisa.
          </EmptyState>
        }
      />
    </div>
  );
}
