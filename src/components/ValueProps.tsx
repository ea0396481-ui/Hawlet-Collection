/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Truck, Award, ShieldCheck, Sparkle } from 'lucide-react';

export default function ValueProps() {
  const items = [
    {
      icon: <Truck size={15} className="text-luxury-burgundy" />,
      title: "Bespoke Delivery",
      subtitle: "Secured domestic shipping"
    },
    {
      icon: <Award size={15} className="text-luxury-burgundy" />,
      title: "Premium Fabrics",
      subtitle: "Highly breathable textiles"
    },
    {
      icon: <ShieldCheck size={15} className="text-luxury-burgundy" />,
      title: "Quality Guarantee",
      subtitle: "Boutique standard checked"
    }
  ];

  return (
    <div
      className="bg-luxury-bg border-y border-luxury-border/60 py-5"
      id="value-propositions-bar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-luxury-border/60">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-center space-x-3 py-2 md:py-0 px-4"
            >
              <div className="p-2 bg-white rounded-full border border-luxury-border shadow-sm flex items-center justify-center">
                {item.icon}
              </div>
              <div className="text-left select-none">
                <h4 className="text-[11px] font-btn font-extrabold tracking-widest text-text-primary uppercase leading-none flex items-center gap-1">
                  <span>{item.title}</span>
                  <Sparkle size={8} className="text-soft-gold" />
                </h4>
                <p className="text-[10px] text-text-secondary font-medium uppercase tracking-wider mt-1 font-sans">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
