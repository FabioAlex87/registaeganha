import type { Timestamp } from 'firebase/firestore';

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
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  createdBy?: string;
}

export interface Coupon {
  productId: string;
  code: string;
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
  prefs?: { categories?: string[] };
  createdAt?: Timestamp;
  lastLoginAt?: Timestamp;
}

export interface Favorite {
  id: string;
  ownerId: string;
  productId: string;
  createdAt?: Timestamp;
}

export interface Message {
  id: string;
  ownerId: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: 'new' | 'read';
  createdAt?: Timestamp;
}

export type SortKey = 'featured' | 'clicks' | 'discount' | 'price-asc' | 'price-desc' | 'recent' | 'alpha';
