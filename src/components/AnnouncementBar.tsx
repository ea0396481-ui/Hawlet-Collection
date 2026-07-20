/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Instagram, Facebook, Phone, MessageSquare } from 'lucide-react';

interface AnnouncementBarProps {
  socialLinks?: {
    instagram: string;
    facebook: string;
    tiktok: string;
    imo?: string;
  };
  phoneNumber?: string;
  whatsAppNumber?: string;
}

export default function AnnouncementBar({
  socialLinks = {
    instagram: "https://www.instagram.com/hawletcollection",
    facebook: "https://www.facebook.com/hawletcollection",
    tiktok: "https://vm.tiktok.com/ZSCewesYF/"
  },
  phoneNumber = "0933128518",
  whatsAppNumber = "251933128518"
}: AnnouncementBarProps) {
  return (
    <div id="premium-top-bar" className="w-full bg-luxury-burgundy text-white">
      {/* Upper Layer: Social & Call-to-Actions (Desktop Split, Mobile Stack) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-white/10 py-2 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-[11px] font-medium tracking-wider">
        {/* Social Media links */}
        <div className="flex items-center space-x-5 select-none">
          <a
            href={socialLinks.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-soft-gold transition-colors duration-300"
            aria-label="Instagram Page"
          >
            <Instagram size={12} className="text-soft-gold" />
            <span className="hidden xs:inline uppercase">Instagram</span>
          </a>
          <a
            href={socialLinks.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-soft-gold transition-colors duration-300"
            aria-label="TikTok Page"
          >
            {/* Custom elegant SVG icon for TikTok */}
            <svg className="w-3 h-3 fill-soft-gold" viewBox="0 0 24 24">
              <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.89-.6-4.09-1.47-.13-.09-.24-.2-.35-.3-.02.11-.03.22-.03.33v7.02c.01 4.11-2.45 7.82-6.38 9.07-3.92 1.28-8.48-.12-10.74-3.64-2.26-3.52-1.74-8.43 1.25-11.39 2.53-2.52 6.64-3.08 9.77-1.37.07-2.91.03-5.83.05-8.75-.1-.03-.2-.07-.3-.11-.08-.04-.15-.08-.21-.13-.04-.04-.07-.09-.09-.15-.02-.05-.03-.1-.03-.16V0h1.41zm-1.41 12.52c-1.92-.12-3.76 1.1-4.32 2.94-.57 1.83.08 3.95 1.58 5.07 1.5 1.14 3.73 1.14 5.23-.01 1.34-1.01 1.95-2.81 1.64-4.47-.23-1.25-.97-2.39-2.06-2.99-.61-.34-1.31-.51-2.07-.54z" />
            </svg>
            <span className="hidden xs:inline uppercase">TikTok</span>
          </a>
          <a
            href={socialLinks.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-soft-gold transition-colors duration-300"
            aria-label="Facebook Page"
          >
            <Facebook size={12} className="text-soft-gold" />
            <span className="hidden xs:inline uppercase">Facebook</span>
          </a>
          <a
            href={`https://wa.me/${whatsAppNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-soft-gold transition-colors duration-300"
            aria-label="WhatsApp"
          >
            <MessageSquare size={12} className="text-soft-gold" />
            <span className="hidden xs:inline uppercase font-bold">WhatsApp</span>
          </a>
        </div>

        {/* Contact direct lines */}
        <div className="flex items-center space-x-4">
          <a
            href={`tel:${phoneNumber}`}
            className="flex items-center gap-1.5 hover:text-soft-gold transition-all duration-300 bg-white/5 hover:bg-white/10 px-3 py-1 rounded-full border border-white/10"
          >
            <Phone size={11} className="text-soft-gold animate-pulse" />
            <span className="font-extrabold tracking-widest text-[10px] uppercase font-btn">Call Now: {phoneNumber}</span>
          </a>
        </div>
      </div>

      {/* Lower Layer: Announcement Banner (Sticky-ready Luxury Bar) */}
      <div className="bg-[#5c0b25] py-2 px-4 text-center text-[11px] sm:text-xs font-medium tracking-widest relative overflow-hidden flex items-center justify-center select-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.08)_0%,transparent_80%)] pointer-events-none" />
        <div className="flex items-center justify-center gap-2 relative z-10 text-white/95">
          <span className="animate-bounce">🚚</span>
          <span className="font-semibold uppercase tracking-wider">
            Free Shipping in Ethiopia on Orders Above <span className="text-soft-gold font-bold font-btn">ETB 10,000</span>
          </span>
        </div>
      </div>
    </div>
  );
}
