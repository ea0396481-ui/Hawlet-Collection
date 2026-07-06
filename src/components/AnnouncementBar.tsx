/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

const announcements = [
  {
    badge: "Special Offer",
    text: "✨ Enjoy 15% OFF All Regular-Priced Abayas ✨",
    highlight: true,
  },
  {
    badge: "Boutique Location",
    text: "📍 ቤተል ተቅዋ መስጂድ ወረድ ብሎ (AJ ሞል ቁጥር 113)",
    highlight: false,
  },
  {
    badge: "Direct Line",
    text: "📞 Call or Order: 0933128518",
    highlight: false,
  }
];

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [visible]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + announcements.length) % announcements.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % announcements.length);
  };

  const active = announcements[currentIndex];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-gradient-to-r from-[#600f1c] via-[#801325] to-[#600f1c] text-white py-1.5 px-10 shadow-sm relative overflow-hidden flex items-center justify-center font-sans border-b border-yellow-600/10"
          id="announcement-bar"
        >
          {/* Decorative subtle visual pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06)_0%,transparent_75%)] pointer-events-none" />

          {/* Nav Controls */}
          <button
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 p-1 hover:bg-white/10 text-white/70 hover:text-white rounded-full transition-all focus:outline-none z-20 cursor-pointer"
            aria-label="Previous announcement"
          >
            <ChevronLeft size={13} />
          </button>

          <div className="w-full max-w-4xl mx-auto px-1 text-center z-10 flex items-center justify-center min-h-[22px] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5"
              >
                <span className="bg-amber-400/10 border border-amber-400/30 text-amber-200 font-bold uppercase tracking-[0.15em] text-[8px] sm:text-[9px] px-2 py-0.5 rounded-xs select-none leading-none">
                  {active.badge}
                </span>
                <span className={`text-[10px] sm:text-xs tracking-wide font-medium ${active.highlight ? 'text-amber-100 font-semibold' : 'text-stone-100'}`}>
                  {active.text}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          <button
            onClick={handleNext}
            className="absolute right-9 sm:right-11 p-1 hover:bg-white/10 text-white/70 hover:text-white rounded-full transition-all focus:outline-none z-20 cursor-pointer"
            aria-label="Next announcement"
          >
            <ChevronRight size={13} />
          </button>

          <button
            onClick={() => setVisible(false)}
            className="absolute right-2 sm:right-3 hover:bg-white/20 text-white p-1 rounded-full transition-all focus:outline-none z-20 cursor-pointer"
            aria-label="Dismiss discount announcement"
            id="dismiss-announcement-btn"
          >
            <X size={12} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
