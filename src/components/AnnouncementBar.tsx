/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-gradient-to-r from-[#e03b5f] via-[#ff4970] to-[#e03b5f] text-white py-2.5 px-8 shadow-xs relative overflow-hidden flex items-center justify-center font-sans border-b border-[#ffb3c1]/30"
          id="announcement-bar"
        >
          <div className="flex items-center justify-center text-center z-10 select-none max-w-5xl mx-auto px-4">
            <span className="text-[11px] md:text-xs font-normal tracking-wide text-white flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span className="bg-white/20 text-white font-black uppercase tracking-wider text-[9px] px-2.5 py-0.5 rounded-sm">
                Boutique Showroom
              </span>
              <span className="font-semibold text-white">📍 ቤተል ተቅዋ መስጂድ ወረድ ብሎ (AJ ሞል ቁጥር 113)</span>
              <span className="text-white/40 hidden sm:inline">•</span>
              <span className="font-bold text-white bg-black/15 px-2 py-0.5 rounded-xs">📞 0933128518</span>
              <span className="text-white/40">•</span>
              <span className="font-black text-amber-200 uppercase tracking-widest text-[10px] md:text-[11px] select-all animate-pulse drop-shadow-sm">
                ✨ Enjoy 15% OFF All Regular-Priced Abayas ✨
              </span>
            </span>
          </div>

          <button
            onClick={() => setVisible(false)}
            className="absolute right-3 hover:bg-white/20 text-white p-1 rounded-full transition-all focus:outline-none z-20 cursor-pointer"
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
