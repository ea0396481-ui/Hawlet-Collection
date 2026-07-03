/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Check, Sparkles } from 'lucide-react';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    // Add to subscribers list in localStorage
    try {
      const saved = localStorage.getItem('fustaann_subscribers');
      const list = saved ? JSON.parse(saved) : [];
      if (!list.includes(email.trim().toLowerCase())) {
        list.push(email.trim().toLowerCase());
        localStorage.setItem('fustaann_subscribers', JSON.stringify(list));
      }
      localStorage.setItem('fustaann_has_subscribed', 'true');
    } catch (err) {
      console.error(err);
    }

    setSubscribed(true);
    setEmail('');
    setTimeout(() => {
      setSubscribed(false);
    }, 4000);
  };

  return (
    <section className="bg-[#ffe5ec] text-stone-800 py-16 px-4 border-t border-[#ffccd5]" id="newsletter-section">
      {/* Decorative vector background */}
      <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-t from-[#ffccd5]/20 to-transparent pointer-events-none" />

      <div className="max-w-xl mx-auto text-center relative z-10 select-none">
        
        <div className="inline-flex items-center space-x-1 mb-3.5 text-[#ff4970]">
          <Sparkles size={13} className="animate-spin text-[#ff4970]" />
          <span className="text-[10px] uppercase font-black tracking-[0.2em]">SUBSCRIBE NOW</span>
        </div>

        <h2 className="text-xl md:text-2xl font-black font-sans tracking-widest uppercase mb-2 text-stone-900">
          JOIN THE COUTURE FAMILY
        </h2>
        
        <p className="text-stone-600 text-xs md:text-[13px] leading-relaxed mb-8 max-w-sm mx-auto">
          Sign up to receive private notifications on exclusive updates, new seasonal arrivals, and unique limited-edition discounts.
        </p>

        {subscribed ? (
          <div className="p-4 bg-white border border-[#ffccd5] rounded-sm inline-flex items-center space-x-2 animate-fadeIn animate-duration-300" id="newsletter-success-box">
            <Check size={18} className="text-[#ff4970]" />
            <span className="text-xs font-bold text-stone-800 uppercase tracking-widest">
              Success! You are subscribed to Hawlet Collection updates.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto" id="newsletter-submit-form">
            <div className="relative flex-1">
              <Mail size={15} className="text-[#ff4970] absolute left-4.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full text-xs font-semibold pl-11 pr-4 py-3.5 bg-white duration-200 focus:bg-stone-50 text-stone-900 font-sans border border-stone-200 hover:border-[#ff4970] focus:border-[#ff4970] rounded-sm focus:outline-none placeholder:text-stone-400"
                id="newsletter-email-input"
              />
            </div>
            
            <button
              type="submit"
              className="bg-[#ff4970] hover:bg-[#e23b5f] text-white border border-[#ff4970] text-xs font-black tracking-widest uppercase py-3.5 px-7 rounded-sm transition-all duration-300 focus:outline-none focus:ring-1 focus:ring-[#ff4970] cursor-pointer"
              id="newsletter-btn-subscribe"
            >
              SUBSCRIBE
            </button>
          </form>
        )}

        <span className="block text-[9px] text-stone-500 font-bold uppercase tracking-wider mt-4">
          Unsubscribe instantly at any time. We honor secure data privacy rules.
        </span>
      </div>
    </section>
  );
}
