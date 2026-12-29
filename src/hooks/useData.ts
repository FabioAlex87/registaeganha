import { useEffect, useMemo, useState } from 'react';
import { collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType, reportFirestoreError } from '../lib/firestoreErrors';
import type { Coupon, Favorite, PartnerLink, Product } from '../lib/types';
import { useAuth } from '../context/AuthContext';

/** Public catalogue (active products only) or the full catalogue for admins. */
export function useProducts(opts: { includeInactive?: boolean } = {}) {
  const { isAdmin } = useAuth();
  const all = Boolean(opts.includeInactive && isAdmin);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const q = all ? collection(db, 'products') : query(collection(db, 'products'), where('active', '==', true));
    return onSnapshot(
      q,
      (snap) => {
        setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product));
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(reportFirestoreError(err, OperationType.LIST, 'products'));
        setLoading(false);
      },
    );
  }, [all]);

  return { products, loading, error };
}

export function usePartners(opts: { includeInactive?: boolean } = {}) {
  const { isAdmin } = useAuth();
  const all = Boolean(opts.includeInactive && isAdmin);
  const [partners, setPartners] = useState<PartnerLink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = all ? collection(db, 'partnerLinks') : query(collection(db, 'partnerLinks'), where('active', '==', true));
    return onSnapshot(
      q,
      (snap) => {
        setPartners(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as PartnerLink).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
        );
        setLoading(false);
      },
      (err) => {
        reportFirestoreError(err, OperationType.LIST, 'partnerLinks');
        setLoading(false);
      },
    );
  }, [all]);

  return { partners, loading };
}

/** Coupons are only visible to signed-in (non-blocked) members. */
export function useCoupons() {
  const { user, isBlocked } = useAuth();
  const [coupons, setCoupons] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user || isBlocked) {
      setCoupons({});
      return;
    }
    return onSnapshot(
      collection(db, 'coupons'),
      (snap) => {
        const map: Record<string, string> = {};
        snap.docs.forEach((d) => {
          const c = d.data() as Coupon;
          if (c.code) map[d.id] = c.code;
        });
        setCoupons(map);
      },
      (err) => reportFirestoreError(err, OperationType.LIST, 'coupons'),
    );
  }, [user, isBlocked]);

  return coupons;
}

export function useFavorites() {
  const { user, ensureSignedIn } = useAuth();
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  useEffect(() => {
    if (!user) {
      setFavorites([]);
      return;
    }
    const q = query(collection(db, 'favorites'), where('ownerId', '==', user.uid));
    return onSnapshot(
      q,
      (snap) => setFavorites(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Favorite)),
      (err) => reportFirestoreError(err, OperationType.LIST, 'favorites'),
    );
  }, [user]);

  const ids = useMemo(() => new Set(favorites.map((f) => f.productId)), [favorites]);

  /** Returns the new state (true = favourited) or null if the user cancelled sign-in. */
  async function toggle(productId: string): Promise<boolean | null> {
    const u = await ensureSignedIn();
    if (!u) return null;
    const favId = `${u.uid}_${productId}`;
    const path = `favorites/${favId}`;
    if (ids.has(productId)) {
      try {
        await deleteDoc(doc(db, 'favorites', favId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
      return false;
    }
    try {
      await setDoc(doc(db, 'favorites', favId), { ownerId: u.uid, productId, createdAt: serverTimestamp() });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
    return true;
  }

  return { favorites, ids, toggle };
}

export function trackClick(productId: string) {
  try {
    navigator.sendBeacon?.(`/api/click/${encodeURIComponent(productId)}`) ||
      fetch(`/api/click/${encodeURIComponent(productId)}`, { method: 'POST', keepalive: true });
  } catch {
    /* non-critical */
  }
}
