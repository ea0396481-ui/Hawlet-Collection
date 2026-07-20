/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Check, Sparkles, Phone, Star } from 'lucide-react';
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
      localStorage.setItem('hawlet_has_subscribed', 'true');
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
    <section className="bg-luxury-bg py-20 px-4 border-t border-luxury-border/60" id="newsletter-section">
      <div className="max-w-3xl mx-auto text-center relative z-10 select-none bg-white p-8 md:p-12 rounded-[16px] border border-luxury-border shadow-elegant">
        
        <div className="inline-flex items-center space-x-1.5 mb-4 text-rose-pink">
          <Star size={12} className="animate-spin text-soft-gold fill-soft-gold" />
          <span className="text-[10px] font-btn font-extrabold uppercase tracking-[0.3em]">Join Our Inner Circle</span>
        </div>

        <h2 className="text-2xl md:text-4xl font-editorial italic font-light text-text-primary uppercase leading-tight mb-3">
          The Hawlet Journal
        </h2>
        
        <p className="text-text-secondary text-xs md:text-sm leading-relaxed mb-8 max-w-md mx-auto">
          Sign up to receive private invitations to exclusive collections, new seasonal arrivals, and unique limited-edition couture updates.
        </p>

        {subscribed ? (
          <div className="p-4 bg-rose-50/50 border border-luxury-border rounded-[16px] inline-flex items-center space-x-2 animate-fadeIn" id="newsletter-success-box">
            <Check size={18} className="text-[#7A1234] stroke-[2.5]" />
            <span className="text-xs font-btn font-bold text-text-primary uppercase tracking-widest">
              Verified! Welcome to the family.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="space-y-4 max-w-lg mx-auto" id="newsletter-submit-form">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Mail size={15} className="text-luxury-burgundy absolute left-4.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address *"
                  className="w-full text-xs font-medium pl-11 pr-4 py-3.5 bg-luxury-bg text-text-primary font-sans border border-luxury-border hover:border-luxury-burgundy focus:border-luxury-burgundy rounded-lg focus:outline-none placeholder:text-text-secondary/40 transition-all"
                  id="newsletter-email-input"
                />
              </div>

              <div className="relative flex-1">
                <Phone size={15} className="text-luxury-burgundy absolute left-4.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number (optional)"
                  className="w-full text-xs font-medium pl-11 pr-4 py-3.5 bg-luxury-bg text-text-primary font-sans border border-luxury-border hover:border-luxury-burgundy focus:border-luxury-burgundy rounded-lg focus:outline-none placeholder:text-text-secondary/40 transition-all"
                  id="newsletter-phone-input"
                />
              </div>
            </div>
            
            <button
              type="submit"
              className="w-full bg-luxury-burgundy hover:bg-soft-gold text-white hover:text-luxury-burgundy text-[11px] font-btn font-extrabold tracking-widest uppercase h-[52px] px-8 rounded-full transition-all duration-300 focus:outline-none cursor-pointer border border-luxury-burgundy hover:border-soft-gold shadow-elegant"
              id="newsletter-btn-subscribe"
            >
              SUBSCRIBE / ይመዝገቡ
            </button>
          </form>
        )}

        <span className="block text-[10px] text-text-secondary/60 font-medium uppercase tracking-wider mt-5">
          Unsubscribe at any time. We honor strict data privacy codes.
        </span>
      </div>
    </section>
  );
}
