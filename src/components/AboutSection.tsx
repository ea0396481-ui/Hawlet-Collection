/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target, Heart, Sparkles, Star } from 'lucide-react';

export default function AboutSection() {
  const points = [
    {
      icon: <Target size={18} className="text-luxury-burgundy" />,
      title: "Our Vision",
      desc: "Delivering elegant style, dynamic comfort, and absolute modesty so that you can express your identity with unshakeable confidence."
    },
    {
      icon: <Heart size={18} className="text-luxury-burgundy" />,
      title: "Your Choice",
      desc: "From classical closed abayas and butterfly cuts to premium custom-embroidered party wear, we tailor options designed for all tastes."
    },
    {
      icon: <Sparkles size={18} className="text-luxury-burgundy" />,
      title: "Couture Quality",
      desc: "Every single stitch, calligraphy thread line, or crystal embellishment is handled by master tailors with delicate, detailed perfection."
    }
  ];

  return (
    <section className="py-24 bg-luxury-bg border-t border-luxury-border/40" id="about-section">
      <div className="max-w-5xl mx-auto px-6 text-center select-none">
        
        {/* Core title */}
        <span className="text-[10px] text-rose-pink font-btn font-extrabold uppercase tracking-[0.3em] block mb-2 flex items-center justify-center gap-1.5">
          <Star size={8} className="text-soft-gold fill-soft-gold animate-pulse" />
          The Hawlet Philosophy
          <Star size={8} className="text-soft-gold fill-soft-gold animate-pulse" />
        </span>
        <h2 className="text-3xl md:text-5xl font-editorial italic font-light text-text-primary uppercase leading-tight">
          About Hawlet Collection
        </h2>
        <div className="w-16 h-[1.5px] bg-soft-gold mx-auto mt-4 mb-10" />

        {/* Core Philosophy Paragraph */}
        <p className="text-text-primary font-editorial italic text-lg md:text-xl leading-relaxed max-w-3xl mx-auto mb-16 px-4">
          &ldquo;Here at Hawlet Collection, we believe that modest clothing should speak of elegance and respect while reflecting your individual identity. Our collections are designed with love, luxury, and perfection just for you.&rdquo;
        </p>

        {/* Tri-Column value statement with 16px rounded corners and very soft shadows */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {points.map((pt, idx) => (
            <div
              key={idx}
              className="bg-white p-8 border border-luxury-border/60 rounded-[16px] shadow-elegant hover:shadow-elegant-lg hover:border-soft-gold transition-all duration-500"
              id={`about-point-${idx}`}
            >
              <div className="w-12 h-12 bg-luxury-bg rounded-full border border-luxury-border flex items-center justify-center mb-6">
                {pt.icon}
              </div>
              <h4 className="text-sm font-btn font-bold uppercase text-text-primary tracking-widest mb-3">
                {pt.title}
              </h4>
              <p className="text-text-secondary text-xs md:text-[13px] leading-relaxed font-sans">
                {pt.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
