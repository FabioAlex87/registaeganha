import { Link } from 'react-router';
import { Copy, Heart, Lock, ExternalLink, Flame, Sparkles, Trophy } from 'lucide-react';
import type { Product } from '../lib/types';
import { categoryName } from '../lib/categories';
import { discountPercent, formatPrice } from '../lib/format';
import { applyAffiliateTag } from '../lib/affiliate';
import { trackClick, useSettings } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface Props {
  product: Product;
  coupon?: string;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => Promise<boolean | null>;
  rank?: number;
}

export default function ProductCard({ product: p, coupon, isFavorite, onToggleFavorite, rank }: Props) {
  const { user, signIn, isBlocked } = useAuth();
  const settings = useSettings();
  const toast = useToast();
  const pct = discountPercent(p);
  const href = settings.autoApplyAffiliateTag ? applyAffiliateTag(p.link, settings) : p.link;

  const fav = async () => {
    const r = await onToggleFavorite(p.id);
    if (r === true) toast('Adicionado aos favoritos');
    if (r === false) toast('Removido dos favoritos', 'info');
  };

  const copy = async () => {
    if (!coupon) return;
    await navigator.clipboard.writeText(coupon);
    toast(`Cupão ${coupon} copiado!`);
  };

  return (
    <article className="card group relative flex flex-col overflow-hidden transition hover:shadow-md hover:border-[#b5bdbd]">
      <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
        {rank != null && (
          <span className="inline-flex items-center gap-1 rounded bg-[#e67a00] px-2 py-0.5 text-xs font-extrabold text-white shadow-xs">
            <Trophy className="h-3 w-3" /> #{rank}
          </span>
        )}
        {pct > 0 && <span className="rounded bg-[#cc0c39] px-2 py-0.5 text-xs font-bold text-white shadow-xs">-{pct}%</span>}
        {p.isPopular && rank == null && (
          <span className="inline-flex items-center gap-1 rounded bg-[#232f3e] px-2 py-0.5 text-xs font-semibold text-[#febd69]">
            <Flame className="h-3 w-3" /> Mais vendido
          </span>
        )}
        {p.exclusive && (
          <span className="inline-flex items-center gap-1 rounded bg-[#007185] px-2 py-0.5 text-xs font-semibold text-white">
            <Sparkles className="h-3 w-3" /> Exclusivo
          </span>
        )}
      </div>

      <button
        onClick={fav}
        className={`absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full border transition cursor-pointer ${
          isFavorite
            ? 'border-[#cc0c39] bg-[#cc0c39] text-white'
            : 'border-[#d5d9d9] bg-white/95 text-[#565959] hover:text-[#cc0c39]'
        }`}
        aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        aria-pressed={isFavorite}
      >
        <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
      </button>

      <Link to={`/oferta/${p.id}`} className="block bg-white px-4 pt-10 pb-3">
        <img
          src={p.img || `${import.meta.env.BASE_URL}logo.png`}
          alt={p.title}
          loading="lazy"
          className="mx-auto h-44 w-full object-contain transition duration-300 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 border-t border-[#f0f2f2] p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#007185]">{categoryName(p.category)}</span>
        <Link to={`/oferta/${p.id}`} className="line-clamp-2 text-sm font-semibold leading-snug text-[#0f1111] hover:text-[#c45500]">
          {p.title}
        </Link>
        <p className="line-clamp-2 text-xs text-[#565959]">{p.description}</p>

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-2xl font-extrabold text-[#0f1111]">{formatPrice(p.price)}</span>
          {p.oldPrice && p.oldPrice > p.price && (
            <span className="text-xs text-[#565959] line-through">{formatPrice(p.oldPrice)}</span>
          )}
        </div>
        {pct > 0 && <span className="text-xs font-semibold text-[#cc0c39]">Oferta com {pct}% de desconto</span>}

        {coupon ? (
          <button
            onClick={copy}
            className="flex items-center justify-between rounded-lg border border-dashed border-[#007600]/60 bg-[#e6f4ea] px-3 py-1.5 text-xs font-semibold text-[#007600] hover:bg-[#d5ebd9] cursor-pointer"
          >
            <span className="font-mono tracking-wider">Cupão: {coupon}</span>
            <Copy className="h-3.5 w-3.5" />
          </button>
        ) : (
          !user &&
          !isBlocked && (
            <button
              onClick={() => signIn()}
              className="flex items-center gap-1.5 rounded-lg border border-dashed border-[#d5d9d9] bg-[#f7fafa] px-3 py-1.5 text-left text-xs text-[#565959] hover:border-[#007185] hover:text-[#007185] cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" /> Entra (Demo) para ver cupões
            </button>
          )
        )}

        <a
          href={href}
          target="_blank"
          rel="nofollow sponsored noopener"
          onClick={() => trackClick(p.id)}
          className="btn btn-primary w-full"
        >
          Ver na Amazon <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}
