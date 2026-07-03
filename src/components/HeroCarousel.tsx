/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Compass } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { HeroSlide } from '../types';

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    category: "EXCLUSIVE SEASON EVENT",
    subtitle: "15 Until 30 June 2026",
    title: "Mid Year Sale",
    ctaText: "EXPLORE SALE",
    imageUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1920&q=85",
    note: "Enjoy 15% OFF all regular-priced abayas. Excludes linen material.",
    waxSeal: true
  },
  {
    id: "slide-2",
    category: "NEW LAUNCH MATTERS",
    subtitle: "One Pair, Years of Wear",
    title: "The Earthbound Essence",
    ctaText: "EXPLORE COLLECTION",
    subCtaText: "THE LOOKBOOK",
    imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1920&q=85",
    note: "Tailored sustainably using our bespoke premium flax linen blends styled with love."
  },
  {
    id: "slide-3",
    category: "MAJESTIC DRAPE EXPERT",
    subtitle: "Watercolour Fluid Silk & Airy Weaves",
    title: "Ocean Breeze",
    ctaText: "VIEW WATERCOLOUR",
    imageUrl: "https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&w=1920&q=85",
    note: "A spectacular celebration of flowing drapes, pastel watercolors, and majestic silhouettes."
  }
];

interface HeroCarouselProps {
  onShopClick: (productId?: string) => void;
  slides?: HeroSlide[];
}

export default function HeroCarousel({ onShopClick, slides }: HeroCarouselProps) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_SLIDES;
  const [current, setCurrent] = useState(0);

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? activeSlides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev === activeSlides.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 8500);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  return (
    <div
      className="relative w-full h-[70vh] md:h-[85vh] bg-sand-200 overflow-hidden group select-none"
      id="hero-carousel"
    >
      {/* Absolute Gradient overlay for branding and readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/65 via-stone-900/15 to-stone-950/20 z-10" />

      {/* Slide rendering */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
          className="absolute inset-0 w-full h-full"
        >
          <ImageWithFallback
            src={activeSlides[current]?.imageUrl || ''}
            alt={activeSlides[current]?.title || ''}
            className="w-full h-full object-cover"
          />

          {/* Floated Wax seal sticker - highly requested luxury theme branding */}
          {activeSlides[current]?.waxSeal && (
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 10 }}
              transition={{ delay: 0.6, type: "spring", stiffness: 100 }}
              className="absolute top-1/4 left-1/2 -translate-x-1/2 md:translate-x-32 z-25 cursor-pointer pointer-events-auto filter drop-shadow-md"
              title="Official Hawlet Collection Wax Seal"
            >
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-red-700/90 border-2 border-red-800 flex items-center justify-center text-red-100 font-editorial font-bold italic text-xs tracking-widest relative overflow-hidden shadow-lg animate-pulse">
                <div className="absolute inset-1 rounded-full border border-dashed border-red-900/40" />
                <span className="text-[10px] md:text-sm uppercase tracking-tighter">hc</span>
              </div>
            </motion.div>
          )}

          {/* Centered Typography layout - elegant styling matching the fustaann look */}
          <div className="absolute inset-0 flex flex-col justify-end items-center text-center pb-20 md:pb-28 px-4 z-20">
            <motion.p
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-sand-100 font-sans tracking-[0.3em] text-[9px] md:text-[10px] font-bold uppercase drop-shadow-xs mb-2"
            >
              {activeSlides[current]?.category}
            </motion.p>

            {/* Custom script styling for titles like "Mid Year Sale" */}
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.6 }}
              className={`text-white text-4xl md:text-6xl lg:text-7xl tracking-wide max-w-4xl drop-shadow-lg ${
                activeSlides[current]?.id === 'slide-1' ? 'font-editorial italic font-light' : 'font-editorial font-light'
              }`}
            >
              {activeSlides[current]?.title}
            </motion.h1>

            <motion.p
              initial={{ y: 25, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="text-sand-50 font-sans text-xs md:text-sm tracking-[0.15em] uppercase font-semibold mt-3 mb-4 opacity-95"
            >
              {activeSlides[current]?.subtitle}
            </motion.p>

            {activeSlides[current]?.note && (
              <motion.p
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="text-stone-300 font-sans text-[10px] md:text-xs tracking-wide max-w-md hidden sm:block mb-8 font-medium leading-relaxed"
              >
                {activeSlides[current]?.note}
              </motion.p>
            )}

            {/* CTA Buttons - minimalist outline exact styling */}
            <div className="flex flex-col sm:flex-row items-center gap-3 mt-4">
              <motion.button
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  const map: { [key: string]: string } = {
                    "slide-1": "dilshah-embellished",
                    "slide-2": "denim-blue-linen",
                    "slide-3": "watercolour-butterfly-open"
                  };
                  onShopClick(map[activeSlides[current]?.id]);
                }}
                className="bg-white/10 hover:bg-white text-white hover:text-stone-950 border border-white/80 hover:border-white text-[10px] md:text-[11px] font-black tracking-[0.25em] py-3.5 px-8 md:px-10 rounded-full shadow-lg flex items-center space-x-2 transition-all duration-300 focus:outline-none cursor-pointer"
                id={`shop-now-${activeSlides[current]?.id}`}
              >
                <span>{activeSlides[current]?.ctaText}</span>
              </motion.button>

              {activeSlides[current]?.subCtaText && (
                <motion.button
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.75, duration: 0.5 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onShopClick("denim-blue-linen")}
                  className="bg-transparent hover:bg-white/10 text-white border border-white/40 text-[10px] md:text-[11px] font-black tracking-[0.25em] py-3.5 px-8 md:px-10 rounded-full flex items-center space-x-2 transition-all duration-300 focus:outline-none cursor-pointer"
                  id={`sub-shop-now-${activeSlides[current]?.id}`}
                >
                  <span>{activeSlides[current]?.subCtaText}</span>
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Manual Slide Toggles */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-stone-900/20 hover:bg-stone-900/60 text-white p-2.5 rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-300 focus:outline-none cursor-pointer"
        aria-label="Previous slide"
        id="carousel-btn-prev"
      >
        <ChevronLeft size={18} />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-stone-900/20 hover:bg-stone-900/60 text-white p-2.5 rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-300 focus:outline-none cursor-pointer"
        aria-label="Next slide"
        id="carousel-btn-next"
      >
        <ChevronRight size={18} />
      </button>

      {/* Indicators bar */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-25">
        {activeSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-2 h-2 rounded-full transition-all duration-300 focus:outline-none cursor-pointer ${
              current === index ? 'bg-amber-100 w-5 shadow-xs' : 'bg-white/35'
            }`}
            aria-label={`Go to slide ${index + 1}`}
            id={`indicator-dot-${index}`}
          />
        ))}
      </div>
    </div>
  );
}
