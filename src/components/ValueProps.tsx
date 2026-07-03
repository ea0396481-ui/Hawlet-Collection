/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Truck, Award, ShieldCheck, HelpCircle } from 'lucide-react';

export default function ValueProps() {
  const items = [
    {
      icon: <Truck size={15} className="text-stone-700" />,
      title: "BOUTIQUE DISPATCH",
      subtitle: "Secured global shipping"
    },
    {
      icon: <Award size={15} className="text-stone-700" />,
      title: "PREMIUM FLAX LINEN",
      subtitle: "Highly breathable fabrics"
    },
    {
      icon: <ShieldCheck size={15} className="text-stone-700" />,
      title: "SECURE EXCHANGE SEAL",
      subtitle: "Authorized package support"
    }
  ];

  return (
    <div
      className="bg-sand-50/50 border-y border-pink-200/40 py-3.5"
      id="value-propositions-bar"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-pink-200/30">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-center space-x-3 py-1.5 md:py-0 px-4"
            >
              <div className="p-1.5 bg-sand-100 rounded-full border border-pink-200/30">
                {item.icon}
              </div>
              <div className="text-left font-sans select-none">
                <h4 className="text-[10px] md:text-[11px] font-black tracking-widest text-stone-900 leading-none">
                  {item.title}
                </h4>
                <p className="text-[9px] md:text-[10px] text-stone-500 font-bold uppercase tracking-wider mt-0.5">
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
