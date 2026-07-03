/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  category: string;
  originalPrice: number; // in Ethiopian Birr (Br)
  price: number; // in Ethiopian Birr (Br)
  discountPercent?: number;
  isSale: boolean;
  imageUrl: string;
  imageUrls?: string[]; // Up to 4 alternative or additional images
  description: string;
  rating: number;
  reviewCount: number;
  sizes: string[]; // e.g. ["52", "54", "56", "58", "60", "62"]
  colors: string[]; // e.g. ["Black", "Midnight Navy", "Mauve", "Champagne"]
  features: string[]; // fabric weight, fit, custom embroidery details
  zoomMaterial?: string; // fabric material info e.g. "Zoom Premium Crepe"
  quantity?: number; // Stock quantity in inventory
  isBestSeller?: boolean;
  isNew?: boolean;
}

export interface CartItem {
  id: string; // unique cart item identifier (ProductId + Size + Color)
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  productName?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  snippet: string;
  content: string;
  date: string;
  readTime: string;
  imageUrl: string;
}

export interface Category {
  id: string;
  name: string;
  displayTitle: string;
  imageUrl: string;
  itemCount: number;
}

export interface HeroSlide {
  id: string;
  category: string;
  subtitle: string;
  title: string;
  badge?: string;
  ctaText: string;
  imageUrl: string;
  note?: string;
  subCtaText?: string;
  waxSeal?: boolean;
}

export interface InstagramPost {
  id: string;
  imageUrl: string;
  caption: string;
  likes: number;
  comments: number;
  timestamp: string;
  permalink: string;
  taggedProductIds?: string[];
}

