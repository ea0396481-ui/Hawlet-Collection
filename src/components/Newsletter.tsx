/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Check, Sparkles, Phone } from 'lucide-react';
import { saveSubscriber } from '../firestoreService';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    if (!cleanEmail && !cleanPhone) return;

    try {
      // Persist to Cloud Firestore (required for multi-device sync)
      await saveSubscriber(cleanEmail, cleanPhone, "", "Newsletter Footer");

      // Set local UI flags to prevent repetitive prompts
      localStorage.setItem('fustaann_has_subscribed', 'true');
    } catch (err) {
      console.error("Failed to save subscriber to Firestore:", err);
    }

    setSubscribed(true);
    setEmail('');
    setPhone('');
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
          <form onSubmit={handleSubscribe} className="space-y-2 max-w-md mx-auto" id="newsletter-submit-form">
            <div className="flex flex-col sm:flex-row gap-2">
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

              <div className="relative flex-1">
                <Phone size={15} className="text-[#ff4970] absolute left-4.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your phone number (optional)"
                  className="w-full text-xs font-semibold pl-11 pr-4 py-3.5 bg-white duration-200 focus:bg-stone-50 text-stone-900 font-sans border border-stone-200 hover:border-[#ff4970] focus:border-[#ff4970] rounded-sm focus:outline-none placeholder:text-stone-400"
                  id="newsletter-phone-input"
                />
              </div>
            </div>
            
            <button
              type="submit"
              className="w-full bg-[#ff4970] hover:bg-[#e23b5f] text-white border border-[#ff4970] text-xs font-black tracking-widest uppercase py-3.5 px-7 rounded-sm transition-all duration-300 focus:outline-none focus:ring-1 focus:ring-[#ff4970] cursor-pointer"
              id="newsletter-btn-subscribe"
            >
              SUBSCRIBE / ይመዝገቡ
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
