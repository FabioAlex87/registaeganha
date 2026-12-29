export interface Product {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  oldPrice: number | null;
  img: string;
  link: string;
  isPopular: boolean;
  exclusive: boolean;
  active: boolean;
  clicks: number;
  createdAt?: number;
  updatedAt?: number;
  createdBy?: string;
}

export interface PartnerLink {
  id: string;
  name: string;
  badge: string;
  category: string;
  description: string;
  features: string[];
  url: string;
  cta: string;
  img: string;
  note?: string;
  order: number;
  active: boolean;
}

export type UserStatus = 'active' | 'blocked';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  status: UserStatus;
  isAdmin: boolean;
  prefs?: { categories?: string[] };
  createdAt?: number;
  lastLoginAt?: number;
}

export interface Favorite {
  id: string;
  ownerId: string;
  productId: string;
  createdAt?: number;
}

export interface Message {
  id: string;
  ownerId: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: 'new' | 'read';
  createdAt?: number;
}

export type SortKey = 'featured' | 'clicks' | 'discount' | 'price-asc' | 'price-desc' | 'recent' | 'alpha';

export interface SiteSettings {
  affiliateTag: string;
  affiliateDomain: string;
  autoApplyAffiliateTag: boolean;
}
