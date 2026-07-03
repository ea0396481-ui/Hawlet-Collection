/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target, Heart, Sparkles } from 'lucide-react';

export default function AboutSection() {
  const points = [
    {
      icon: <Target size={18} className="text-[#ff4970]" />,
      title: "Our Vision",
      desc: "Delivering elegant style, dynamic comfort, and absolute modesty so that you can express your identity with unshakeable confidence."
    },
    {
      icon: <Heart size={18} className="text-[#ff4970]" />,
      title: "Your Choice",
      desc: "From classical closed abayas and butterfly cuts to premium custom-embroidered party wear, we tailor options designed for all tastes."
    },
    {
      icon: <Sparkles size={18} className="text-[#ff4970]" />,
      title: "Couture Quality",
      desc: "Every single stitch, calligraphy thread line, or crystal embellishment is handled by master tailors with delicate, detailed perfection."
    }
  ];

  return (
    <section className="py-16 bg-sand-50/50 border-t border-[#ffb3c1]/30" id="about-section">
      <div className="max-w-4xl mx-auto px-6 text-center">
        {/* Core title */}
        <span className="text-[10px] text-[#ff4970] font-extrabold uppercase tracking-[0.25em] block mb-2">
          MADE WITH ETHICAL HEARTS
        </span>
        <h2 className="text-2xl md:text-3xl font-black font-sans tracking-widest text-stone-900 uppercase">
          ABOUT HAWLET COLLECTION
        </h2>
        <div className="w-12 h-1 bg-[#ff4970] mx-auto mt-2 mb-8" />

        {/* Core Philosophy Paragraph (exactly matching screenshot message and feel) */}
        <p className="text-stone-700 font-serif italic text-base md:text-lg leading-relaxed max-w-2xl mx-auto mb-12">
          &ldquo;Here at Hawlet Collection, we believe that modest clothing can also be stylish and reflect your individual identity. Our collections are designed with love and perfection just for you.&rdquo;
        </p>

        {/* Tri-Column value statement */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 text-left">
          {points.map((pt, idx) => (
            <div
              key={idx}
              className="bg-white p-6 border border-[#ffb3c1]/30 rounded-sm hover:shadow-md hover:border-[#ff4970]/30 duration-300"
              id={`about-point-${idx}`}
            >
              <div className="w-10 h-10 bg-sand-100 rounded-full border border-[#ffb3c1]/35 flex items-center justify-center mb-4">
                {pt.icon}
              </div>
              <h4 className="text-xs font-black uppercase text-stone-900 tracking-wider mb-2">
                {pt.title}
              </h4>
              <p className="text-stone-600 text-xs leading-relaxed font-sans">
                {pt.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
