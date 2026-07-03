/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Category } from '../types';
import ImageWithFallback from './ImageWithFallback';

interface CategoriesGridProps {
  categories: Category[];
  onCategorySelect: (catId: string) => void;
  onNavigateToSection: (sectionId: string) => void;
}

export default function CategoriesGrid({ categories, onCategorySelect, onNavigateToSection }: CategoriesGridProps) {
  const handleCatClick = (id: string) => {
    onCategorySelect(id);
    onNavigateToSection("products-catalog");
  };

  return (
    <section className="py-12 bg-white" id="categories-collection-grid">
      <div className="max-w-7xl mx-auto px-4 md:px-8 text-center select-none">
        
        {/* Simple elegant title header */}
        <h2 className="text-2xl md:text-3.5xl font-editorial italic font-light text-stone-900 uppercase mb-2 leading-tight">
          Curated Collection
        </h2>
        <div className="w-12 h-0.5 bg-[#ff4970] mx-auto mb-8" />

        {/* Categories Tiles loop (Classic Grid styling mirroring screenshot) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, idx) => (
            <button
              key={`${cat.id}-${idx}`}
              onClick={() => handleCatClick(cat.id)}
              className="group relative flex flex-col items-center bg-stone-50 border border-stone-200/40 rounded-sm overflow-hidden focus:outline-none focus:ring-1 focus:ring-stone-500 duration-300 hover:shadow-lg focus:scale-101"
              id={`cat-tile-${cat.id}`}
            >
              {/* Box Image */}
              <div className="w-full aspect-[4/5] overflow-hidden bg-stone-100">
                <ImageWithFallback
                  src={cat.imageUrl}
                  alt={cat.displayTitle}
                  className="w-full h-full object-cover group-hover:scale-105 duration-500 ease-out"
                />
              </div>

              {/* Text label details */}
              <div className="p-3 w-full text-center bg-white border-t border-stone-100">
                <h4 className="text-[11px] font-extrabold text-stone-800 tracking-wider uppercase group-hover:text-stone-950 transition-colors">
                  {cat.displayTitle}
                </h4>
                <span className="text-[9px] text-stone-400 font-bold block uppercase mt-0.5">
                  {cat.itemCount} Designs available
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
