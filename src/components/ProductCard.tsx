import { Link } from 'react-router';
import { Copy, Heart, Lock, ExternalLink, Flame, Sparkles } from 'lucide-react';
import type { Product } from '../lib/types';
import { categoryName } from '../lib/categories';
import { discountPercent, formatPrice } from '../lib/format';
import { trackClick } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { friendlyError } from '../lib/firestoreErrors';

interface Props {
  product: Product;
  coupon?: string;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => Promise<boolean | null>;
}

export default function ProductCard({ product: p, coupon, isFavorite, onToggleFavorite }: Props) {
  const { user, signIn, isBlocked } = useAuth();
  const toast = useToast();
  const pct = discountPercent(p);

  const fav = async () => {
    try {
      const r = await onToggleFavorite(p.id);
      if (r === true) toast('Adicionado aos favoritos');
      if (r === false) toast('Removido dos favoritos', 'info');
    } catch (e) {
      toast(friendlyError(e), 'error');
    }
  };

  const copy = async () => {
    if (!coupon) return;
    await navigator.clipboard.writeText(coupon);
    toast(`Cupão ${coupon} copiado!`);
  };

  return (
    <article className="card group relative flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-white/10">
      <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
        {pct > 0 && <span className="rounded-lg bg-brand-500 px-2 py-1 text-xs font-bold text-white shadow">-{pct}%</span>}
        {p.isPopular && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-ink-900/80 px-2 py-1 text-xs font-semibold text-amber-300 backdrop-blur">
            <Flame className="h-3 w-3" /> Popular
          </span>
        )}
        {p.exclusive && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-accent-500/90 px-2 py-1 text-xs font-semibold text-white">
            <Sparkles className="h-3 w-3" /> Exclusivo
          </span>
        )}
      </div>
      <button
        onClick={fav}
        className={`absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition cursor-pointer ${
          isFavorite ? 'bg-rose-500 text-white' : 'bg-ink-900/70 text-slate-300 hover:text-rose-400'
        }`}
        aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        aria-pressed={isFavorite}
      >
        <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
      </button>

      <Link to={`/oferta/${p.id}`} className="block bg-white p-4">
        <img
          src={p.img || '/logo.png'}
          alt={p.title}
          loading="lazy"
          className="mx-auto h-44 w-full object-contain transition duration-300 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{categoryName(p.category)}</span>
        <Link to={`/oferta/${p.id}`} className="line-clamp-2 font-semibold leading-snug text-white hover:text-brand-300">
          {p.title}
        </Link>
        <p className="line-clamp-2 text-sm text-slate-400">{p.description}</p>

        <div className="mt-auto flex items-end gap-2">
          <span className="text-2xl font-extrabold text-white">{formatPrice(p.price)}</span>
          {p.oldPrice && p.oldPrice > p.price && (
            <span className="pb-1 text-sm text-slate-500 line-through">{formatPrice(p.oldPrice)}</span>
          )}
        </div>

        {coupon ? (
          <button
            onClick={copy}
            className="flex items-center justify-between rounded-xl border border-dashed border-brand-400/50 bg-brand-500/10 px-3 py-2 text-sm text-brand-200 hover:bg-brand-500/20 cursor-pointer"
          >
            <span className="font-mono font-bold tracking-wider">{coupon}</span>
            <Copy className="h-4 w-4" />
          </button>
        ) : (
          !user &&
          !isBlocked && (
            <button
              onClick={() => signIn()}
              className="flex items-center gap-2 rounded-xl border border-dashed border-white/10 px-3 py-2 text-left text-xs text-slate-400 hover:border-brand-400/40 hover:text-brand-200 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" /> Entra para ver cupões exclusivos
            </button>
          )
        )}

        <a
          href={p.link}
          target="_blank"
          rel="nofollow sponsored noopener"
          onClick={() => trackClick(p.id)}
          className="btn btn-primary w-full"
        >
          Ver oferta na Amazon <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </article>
  );
}
