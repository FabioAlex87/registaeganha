import productsSeed from '../../data/products.json';
import partnersSeed from '../../data/partners.json';
import type { Favorite, Message, PartnerLink, Product, SiteSettings, UserProfile } from './types';

const STORAGE_KEY = 'descontosprime_local_db_v1';

export const DEFAULT_SETTINGS: SiteSettings = {
  affiliateTag: 'registaeganha-21',
  affiliateDomain: 'amazon.es',
  autoApplyAffiliateTag: true,
};

export interface LocalDB {
  products: Product[];
  coupons: Record<string, string>;
  partners: PartnerLink[];
  users: UserProfile[];
  favorites: Favorite[];
  messages: Message[];
  settings: SiteSettings;
}

function parseEuro(text: unknown): number | null {
  if (typeof text === 'number') return text;
  if (!text) return null;
  const n = parseFloat(String(text).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function createInitialDB(): LocalDB {
  const now = Date.now();
  const products: Product[] = [];
  const coupons: Record<string, string> = {};

  (productsSeed.products || []).forEach((p, idx) => {
    products.push({
      id: p.id,
      title: p.title,
      description: p.description || '',
      category: p.cat,
      price: parseEuro(p.price) ?? 0,
      oldPrice: parseEuro(p.oldPrice),
      img: p.img || '',
      link: p.link,
      isPopular: Boolean(p.isPopular),
      exclusive: false,
      active: true,
      clicks: 0,
      createdAt: now - idx * 60_000,
      updatedAt: now,
      createdBy: 'seed',
    });
    if (p.coupon) coupons[p.id] = p.coupon;
  });

  const partners: PartnerLink[] = partnersSeed.map((p) => ({
    img: '',
    ...p,
    active: true,
  }));

  const users: UserProfile[] = [
    {
      uid: 'demo_admin',
      displayName: 'Admin Demo',
      email: 'admin@local.demo',
      photoURL: '',
      status: 'active',
      isAdmin: true,
      prefs: { categories: ['eletronica', 'computadores'] },
      createdAt: now - 86_400_000 * 7,
      lastLoginAt: now,
    },
    {
      uid: 'demo_member',
      displayName: 'Visitante Demo',
      email: 'utilizador@local.demo',
      photoURL: '',
      status: 'active',
      isAdmin: false,
      prefs: { categories: ['casa-cozinha', 'eletrodomesticos'] },
      createdAt: now - 86_400_000 * 2,
      lastLoginAt: now,
    },
  ];

  return { products, coupons, partners, users, favorites: [], messages: [], settings: { ...DEFAULT_SETTINGS } };
}

let memoryDB: LocalDB | null = null;
const listeners = new Set<() => void>();

export function getDB(): LocalDB {
  if (memoryDB) return memoryDB;
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('registaeganha_local_db_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalDB>;
      memoryDB = {
        products: parsed.products ?? [],
        coupons: parsed.coupons ?? {},
        partners: parsed.partners ?? [],
        users: parsed.users ?? [],
        favorites: parsed.favorites ?? [],
        messages: parsed.messages ?? [],
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      };
      return memoryDB;
    }
  } catch {
    /* fall through to seed */
  }
  memoryDB = createInitialDB();
  persist();
  return memoryDB;
}

function persist() {
  if (!memoryDB) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDB));
  } catch {
    /* quota/storage unavailable */
  }
}

export function updateDB(mutator: (db: LocalDB) => void) {
  const db = getDB();
  mutator(db);
  memoryDB = { ...db };
  persist();
  listeners.forEach((fn) => fn());
}

export function subscribeDB(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function resetDB() {
  memoryDB = createInitialDB();
  persist();
  listeners.forEach((fn) => fn());
}

export function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
