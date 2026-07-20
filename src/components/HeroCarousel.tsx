/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { HeroSlide } from '../types';

interface HeroCarouselProps {
  onShopClick: (productId?: string) => void;
  slides?: HeroSlide[];
}

export default function HeroCarousel({ onShopClick, slides }: HeroCarouselProps) {
  const activeSlides = slides || [];
  const [current, setCurrent] = useState(0);

  const prevSlide = () => {
    if (activeSlides.length === 0) return;
    setCurrent((prev) => (prev === 0 ? activeSlides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    if (activeSlides.length === 0) return;
    setCurrent((prev) => (prev === activeSlides.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (activeSlides.length === 0) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 9000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  if (activeSlides.length === 0) {
    return (
      <div
        className="relative w-full h-[45vh] md:h-[60vh] bg-luxury-burgundy flex flex-col items-center justify-center text-center px-4"
        id="hero-carousel-empty"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.15)_0%,transparent_75%)]" />
        <div className="z-20 text-center select-none max-w-xl">
          <span className="text-[10px] text-soft-gold font-btn font-extrabold uppercase tracking-[0.3em] block mb-3">
            ELEGANCE IN EVERY THREAD
          </span>
          <h2 className="text-3xl md:text-5xl font-editorial font-light tracking-wide text-white mb-4 leading-tight">
            Hawlet Collection
          </h2>
          <div className="w-16 h-[1.5px] bg-soft-gold mx-auto mb-6" />
          <p className="text-luxury-bg/85 font-sans text-sm tracking-widest max-w-md mx-auto leading-relaxed">
            Premium Custom-Tailored Abayas & Modest Couture imported with meticulous precision.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-[75vh] md:h-[90vh] bg-luxury-bg overflow-hidden group select-none"
      id="hero-carousel"
    >
      {/* Absolute Gradient overlay for maximum readability and branding */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35 z-10" />

      {/* Slide rendering with Ken Burns scale zoom */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full"
        >
          {/* Ken Burns zooming container */}
          <motion.div 
            initial={{ scale: 1.05 }}
            animate={{ scale: 1.01 }}
            transition={{ duration: 9, ease: "linear" }}
            className="w-full h-full"
          >
            <ImageWithFallback
              src={activeSlides[current]?.imageUrl || ''}
              alt={activeSlides[current]?.title || ''}
              className="w-full h-full object-cover object-center"
            />
          </motion.div>

          {/* Floated Wax seal sticker - high-end brand motif */}
          {activeSlides[current]?.waxSeal && (
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1.05, rotate: 12 }}
              transition={{ delay: 0.8, type: "spring", stiffness: 90 }}
              className="absolute top-[18%] right-[10%] md:right-[15%] z-25 cursor-pointer pointer-events-auto filter drop-shadow-xl"
              title="Official Hawlet Collection Certificate"
            >
              <div className="w-14 h-14 md:w-20 md:h-20 rounded-full bg-luxury-burgundy border-2 border-soft-gold flex flex-col items-center justify-center text-soft-gold font-editorial font-bold italic tracking-wider shadow-elegant-lg relative overflow-hidden">
                <div className="absolute inset-1 rounded-full border border-dashed border-soft-gold/30" />
                <span className="text-[11px] md:text-sm uppercase tracking-widest font-normal">HC</span>
                <span className="text-[7px] font-sans uppercase tracking-[0.1em] text-white/70">Luxury</span>
              </div>
            </motion.div>
          )}

          {/* Centered Typography layout - elegant styling matching modist e-commerce brands */}
          <div className="absolute inset-0 flex flex-col justify-end items-center text-center pb-24 md:pb-32 px-4 sm:px-8 z-20">
            {/* Category Tag */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-soft-gold font-btn tracking-[0.35em] text-[10px] md:text-[11px] uppercase font-bold mb-3 flex items-center gap-2"
            >
              <Sparkles size={11} className="text-soft-gold animate-pulse" />
              <span>{activeSlides[current]?.category}</span>
              <Sparkles size={11} className="text-soft-gold animate-pulse" />
            </motion.p>

            {/* Title in playfair display */}
            <motion.h2
              initial={{ y: 25, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.8 }}
              className="text-white text-3xl sm:text-5xl md:text-6xl lg:text-[70px] font-editorial italic font-light tracking-wide max-w-4xl drop-shadow-lg mb-4 leading-tight capitalize"
            >
              {activeSlides[current]?.title}
            </motion.h2>

            {/* Subtitle in Poppins */}
            <motion.p
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="text-luxury-bg/90 font-sans text-xs md:text-sm tracking-[0.2em] uppercase font-medium max-w-2xl mb-4 leading-relaxed"
            >
              {activeSlides[current]?.subtitle}
            </motion.p>

            {/* Note block */}
            {activeSlides[current]?.note && (
              <motion.p
                initial={{ y: 35, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.65, duration: 0.6 }}
                className="text-white/70 font-sans text-[11px] md:text-xs tracking-wider max-w-lg hidden md:block mb-8 font-normal leading-relaxed"
              >
                {activeSlides[current]?.note}
              </motion.p>
            )}

            {/* CTA Buttons - Premium Pill background */}
            <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
              <motion.button
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  const map: { [key: string]: string } = {
                    "slide-1": "dilshah-embellished",
                    "slide-2": "denim-blue-linen",
                    "slide-3": "watercolour-butterfly-open"
                  };
                  onShopClick(map[activeSlides[current]?.id]);
                }}
                className="bg-luxury-burgundy hover:bg-soft-gold text-white hover:text-luxury-burgundy text-[11px] font-btn tracking-[0.2em] font-bold uppercase w-60 sm:w-auto h-[52px] px-10 rounded-full shadow-elegant-lg flex items-center justify-center space-x-2 transition-all duration-300 focus:outline-none cursor-pointer border border-luxury-burgundy hover:border-soft-gold"
                id={`shop-now-${activeSlides[current]?.id}`}
              >
                <span>{activeSlides[current]?.ctaText || "Shop Collection"}</span>
              </motion.button>

              {activeSlides[current]?.subCtaText && (
                <motion.button
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.85, duration: 0.6 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onShopClick("denim-blue-linen")}
                  className="bg-transparent hover:bg-white/10 text-white border border-white/60 hover:border-white text-[11px] font-btn tracking-[0.2em] font-bold uppercase w-60 sm:w-auto h-[52px] px-10 rounded-full flex items-center justify-center space-x-2 transition-all duration-300 focus:outline-none cursor-pointer"
                  id={`sub-shop-now-${activeSlides[current]?.id}`}
                >
                  <span>{activeSlides[current]?.subCtaText}</span>
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Manual Slide Toggle Buttons (Visible on hover) */}
      <button
        onClick={prevSlide}
        className="absolute left-6 top-1/2 -translate-y-1/2 z-20 bg-black/10 hover:bg-luxury-burgundy text-white hover:text-white p-3.5 rounded-full border border-white/15 opacity-0 group-hover:opacity-100 transition-all duration-300 focus:outline-none cursor-pointer hover:border-luxury-burgundy shadow-elegant"
        aria-label="Previous slide"
        id="carousel-btn-prev"
      >
        <ChevronLeft size={20} />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-6 top-1/2 -translate-y-1/2 z-20 bg-black/10 hover:bg-luxury-burgundy text-white hover:text-white p-3.5 rounded-full border border-white/15 opacity-0 group-hover:opacity-100 transition-all duration-300 focus:outline-none cursor-pointer hover:border-luxury-burgundy shadow-elegant"
        aria-label="Next slide"
        id="carousel-btn-next"
      >
        <ChevronRight size={20} />
      </button>

      {/* Progress Indicators Bar */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2.5 z-25">
        {activeSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`h-1.5 rounded-full transition-all duration-300 focus:outline-none cursor-pointer ${
              current === index ? 'bg-soft-gold w-8 shadow-elegant' : 'bg-white/40 w-2.5'
            }`}
            aria-label={`Go to slide ${index + 1}`}
            id={`indicator-dot-${index}`}
          />
        ))}
      </div>
    </div>
  );
}
