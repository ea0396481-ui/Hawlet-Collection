/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Category } from '../types';
import ImageWithFallback from './ImageWithFallback';
import { Sparkle } from 'lucide-react';

interface CategoriesGridProps {
  categories: Category[];
  onCategorySelect: (catId: string) => void;
  onNavigateToSection: (sectionId: string) => void;
}

// Hand-curated premium editorial placeholders for our luxury categories
const LUXURY_FALLBACK_CATEGORIES: Category[] = [
  {
    id: "plain-abayas",
    name: "Plain Abayas",
    displayTitle: "Plain Abayas",
    imageUrl: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?q=80&w=600&auto=format&fit=crop",
    itemCount: 12
  },
  {
    id: "luxury-abayas",
    name: "Luxury Abayas",
    displayTitle: "Luxury Abayas",
    imageUrl: "https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=600&auto=format&fit=crop",
    itemCount: 8
  },
  {
    id: "open-abayas",
    name: "Open Abayas",
    displayTitle: "Open Abayas",
    imageUrl: "https://images.unsplash.com/photo-1595959183075-c1d09e519826?q=80&w=600&auto=format&fit=crop",
    itemCount: 9
  },
  {
    id: "prayer-sets",
    name: "Prayer Sets",
    displayTitle: "Prayer Sets",
    imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=600&auto=format&fit=crop",
    itemCount: 6
  },
  {
    id: "hijabs",
    name: "Premium Hijabs",
    displayTitle: "Premium Hijabs",
    imageUrl: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=600&auto=format&fit=crop",
    itemCount: 15
  },
  {
    id: "accessories",
    name: "Fine Accessories",
    displayTitle: "Fine Accessories",
    imageUrl: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600&auto=format&fit=crop",
    itemCount: 11
  }
];

export default function CategoriesGrid({ categories, onCategorySelect, onNavigateToSection }: CategoriesGridProps) {
  // Merge or default to the 6 luxury categories requested by user
  const displayCategories = categories && categories.length >= 4 
    ? categories 
    : LUXURY_FALLBACK_CATEGORIES;

  const handleCatClick = (id: string) => {
    onCategorySelect(id);
    onNavigateToSection("products-catalog");
  };

  return (
    <section className="py-20 bg-white" id="categories-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center select-none">
        
        {/* Luxury Section Header */}
        <div className="flex flex-col items-center mb-14">
          <span className="text-[10px] text-rose-pink font-btn font-extrabold uppercase tracking-[0.35em] mb-2 flex items-center gap-1.5">
            <Sparkle size={10} className="text-soft-gold" />
            Shop By Silhouette
            <Sparkle size={10} className="text-soft-gold" />
          </span>
          <h2 className="text-3xl md:text-5xl font-editorial italic font-light text-text-primary uppercase leading-tight">
            Curated Collections
          </h2>
          <div className="w-16 h-[1.5px] bg-soft-gold mt-4 mb-3" />
          <p className="text-text-secondary text-xs tracking-widest uppercase font-medium">
            Explore meticulously tailored premium modest statements
          </p>
        </div>

        {/* Categories Grid (Luxury rounded 16px cards with gold border overlays) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 md:gap-8">
          {displayCategories.map((cat, idx) => (
            <button
              key={`${cat.id}-${idx}`}
              onClick={() => handleCatClick(cat.id)}
              className="group relative flex flex-col bg-white rounded-[16px] border border-luxury-border/60 overflow-hidden focus:outline-none focus:ring-1 focus:ring-luxury-burgundy transition-all duration-500 hover:shadow-elegant hover:border-soft-gold"
              id={`cat-tile-${cat.id}`}
            >
              {/* Box Image Aspect-Ratio Container */}
              <div className="w-full aspect-[3/4] overflow-hidden bg-luxury-bg relative">
                <ImageWithFallback
                  src={cat.imageUrl}
                  alt={cat.displayTitle}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                
                {/* Micro Ambient golden hover overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-luxury-burgundy/15 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              {/* Text label details */}
              <div className="p-4 w-full text-center bg-white border-t border-luxury-border/30 flex flex-col items-center justify-center flex-1">
                <h4 className="text-[12px] font-btn font-bold text-text-primary tracking-widest uppercase group-hover:text-luxury-burgundy transition-colors duration-300">
                  {cat.displayTitle}
                </h4>
                <span className="text-[9.5px] text-text-secondary font-semibold block uppercase mt-1 tracking-wider">
                  {cat.itemCount || 8} Masterpieces
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
