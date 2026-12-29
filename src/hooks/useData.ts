import { useEffect, useMemo, useRef, useState } from 'react';
import { getDB, subscribeDB, updateDB } from '../lib/localStore';
import type { Favorite, Message, PartnerLink, Product, UserProfile } from '../lib/types';
import { useAuth } from '../context/AuthContext';

function useDBSnapshot<T>(selector: () => T): T {
  const selectorRef = useRef(selector);
  selectorRef.current = selector;
  const [state, setState] = useState<T>(() => selector());
  useEffect(() => subscribeDB(() => setState(selectorRef.current())), []);
  return state;
}

export function useProducts(opts: { includeInactive?: boolean } = {}) {
  const { isAdmin } = useAuth();
  const all = Boolean(opts.includeInactive && isAdmin);
  const items = useDBSnapshot(() => [...getDB().products]);
  const products = useMemo(() => (all ? items : items.filter((p) => p.active)), [items, all]);
  return { products: products as Product[], loading: false, error: null as string | null };
}

export function usePartners(opts: { includeInactive?: boolean } = {}) {
  const { isAdmin } = useAuth();
  const all = Boolean(opts.includeInactive && isAdmin);
  const items = useDBSnapshot(() => [...getDB().partners]);
  const partners = useMemo(
    () => (all ? items : items.filter((p) => p.active)).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [items, all],
  );
  return { partners: partners as PartnerLink[], loading: false };
}

export function useCoupons() {
  const { user, isBlocked } = useAuth();
  const map = useDBSnapshot(() => ({ ...getDB().coupons }));
  return user && !isBlocked ? map : {};
}

export function useFavorites() {
  const { user, ensureSignedIn } = useAuth();
  const allFavs = useDBSnapshot(() => [...getDB().favorites]);

  const favorites = useMemo<Favorite[]>(
    () => (user ? allFavs.filter((f) => f.ownerId === user.uid) : []),
    [allFavs, user],
  );
  const ids = useMemo(() => new Set(favorites.map((f) => f.productId)), [favorites]);

  async function toggle(productId: string): Promise<boolean | null> {
    const u = await ensureSignedIn();
    if (!u) return null;
    const favId = `${u.uid}_${productId}`;
    let added = false;
    updateDB((db) => {
      const idx = db.favorites.findIndex((f) => f.id === favId);
      if (idx >= 0) {
        db.favorites.splice(idx, 1);
        added = false;
      } else {
        db.favorites.push({ id: favId, ownerId: u.uid, productId, createdAt: Date.now() });
        added = true;
      }
    });
    return added;
  }

  return { favorites, ids, toggle };
}

export function useAllUsers(): UserProfile[] {
  return useDBSnapshot(() => [...getDB().users]);
}

export function useMessages(): Message[] {
  return useDBSnapshot(() => [...getDB().messages].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)));
}

export function useSettings() {
  return useDBSnapshot(() => ({ ...getDB().settings }));
}

export function trackClick(productId: string) {
  updateDB((db) => {
    const p = db.products.find((x) => x.id === productId);
    if (p) p.clicks = (p.clicks ?? 0) + 1;
  });
}
