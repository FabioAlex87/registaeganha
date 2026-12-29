import { useMemo } from 'react';
import { Link } from 'react-router';
import { Heart } from 'lucide-react';
import { useFavorites, useProducts } from '../hooks/useData';
import ProductGrid, { EmptyState } from '../components/ProductGrid';
import { useAuth } from '../context/AuthContext';

export default function Favorites() {
  const { user, signIn, loading: authLoading } = useAuth();
  const { products, loading } = useProducts();
  const { ids, favorites } = useFavorites();

  const favProducts = useMemo(() => products.filter((p) => ids.has(p.id)), [products, ids]);
  const expired = favorites.length - favProducts.length;

  if (!user && !authLoading) {
    return (
      <EmptyState title="Guarda as tuas ofertas favoritas">
        <p>Entra com um perfil de demonstração para guardares ofertas localmente neste navegador.</p>
        <button onClick={() => signIn()} className="btn btn-primary mt-4">Entrar (Demo)</button>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-extrabold text-[#0f1111]">
          <Heart className="h-7 w-7 text-[#cc0c39]" /> Os meus favoritos
        </h1>
        <p className="mt-1 text-sm text-[#565959]">
          {favProducts.length} oferta{favProducts.length === 1 ? '' : 's'} guardada{favProducts.length === 1 ? '' : 's'}
          {expired > 0 && ` · ${expired} já expirou`}
        </p>
      </div>
      <ProductGrid
        products={favProducts}
        loading={loading || authLoading}
        empty={
          <EmptyState title="Ainda não tens favoritos">
            Toca no coração de qualquer oferta para a guardares aqui. <Link to="/ofertas" className="text-[#007185] underline">Explorar ofertas</Link>
          </EmptyState>
        }
      />
    </div>
  );
}
