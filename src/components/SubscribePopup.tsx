/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Check, Sparkles, Phone } from 'lucide-react';

import { saveSubscriber } from '../firestoreService';

export default function SubscribePopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    // Check if already subscribed
    try {
      const hasSubbed = localStorage.getItem('fustaann_has_subscribed');
      if (hasSubbed === 'true') {
        setIsDone(true);
        return;
      }
    } catch (e) {
      console.error(e);
    }

    // Set up a 10-second check loop
    const interval = setInterval(() => {
      try {
        const hasSubbed = localStorage.getItem('fustaann_has_subscribed');
        if (hasSubbed === 'true') {
          setIsDone(true);
          setIsOpen(false);
          clearInterval(interval);
          return;
        }
      } catch (e) {
        console.error(e);
      }

      // Only open if not already open and not subscribed
      setIsOpen(true);
    }, 10000); // every 10 seconds

    return () => clearInterval(interval);
  }, [isDone]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    if (!cleanEmail && !cleanPhone) return;

    try {
      // Save subscriber to Cloud Firestore
      await saveSubscriber(cleanEmail, cleanPhone, "", "Popup Notification");
      
      // Mark locally as subscribed so the popup doesn't reappear on this device
      localStorage.setItem('fustaann_has_subscribed', 'true');
    } catch (err) {
      console.error("Failed to save subscriber to Firestore:", err);
    }

    setSubscribed(true);
    setEmail('');
    setPhone('');
    setIsDone(true);

    // Auto close after 3 seconds
    setTimeout(() => {
      setIsOpen(false);
    }, 3000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-stone-900/15 cursor-default select-none font-sans"
        onClick={() => setIsOpen(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="bg-white rounded-lg p-6 max-w-sm w-full shadow-2xl border-2 border-[#ffccd5] relative text-center"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-stone-100 text-stone-500 transition-colors cursor-pointer"
            aria-label="Close subscription popup"
          >
            <X size={16} />
          </button>

          {/* Icon */}
          <div className="mx-auto w-12 h-12 bg-[#ffe5ec] rounded-full flex items-center justify-center text-[#ff4970] mb-4">
            <Sparkles size={22} className="animate-pulse" />
          </div>

          {/* Bilingual Title */}
          <h3 className="text-base font-black tracking-wider text-stone-900 uppercase mb-1">
            JOIN FUSTAANN COUTURE
          </h3>
          <h4 className="text-xs font-black tracking-wider text-[#ff4970] uppercase mb-3">
            የፉስታን ቤተሰብ ይሁኑ
          </h4>

          {/* Bilingual Description */}
          <p className="text-stone-600 text-[11px] leading-relaxed mb-5 px-1">
            Subscribe now to get updates on exclusive new arrivals, sales, and modest fashion tips!
            <br />
            <span className="text-stone-500 font-medium">አዳዲስ ልብሶች፣ ልዩ ቅናሾች እና ፋሽን መረጃዎች ሲኖሩ ፈጥነን እናሳውቆታለን!</span>
          </p>

          {subscribed ? (
            <motion.div 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-emerald-50 border border-emerald-200 rounded-sm flex items-center justify-center gap-2 text-emerald-800"
            >
              <Check size={16} className="shrink-0" />
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-wider">Thank you for subscribing!</p>
                <p className="text-[9px] font-semibold">ስለተመዘገቡ እናመሰግናለን!</p>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="relative">
                <Mail size={14} className="text-[#ff4970] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email / ኢሜል ያስገቡ"
                  className="w-full text-[11px] font-semibold pl-9 pr-3 py-2.5 bg-stone-50 text-stone-900 border border-stone-200 hover:border-[#ff4970] focus:border-[#ff4970] rounded-sm focus:outline-none placeholder:text-stone-400"
                />
              </div>

              <div className="relative">
                <Phone size={14} className="text-[#ff4970] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number (optional) / ስልክ ቁጥር"
                  className="w-full text-[11px] font-semibold pl-9 pr-3 py-2.5 bg-stone-50 text-stone-900 border border-stone-200 hover:border-[#ff4970] focus:border-[#ff4970] rounded-sm focus:outline-none placeholder:text-stone-400"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#ff4970] hover:bg-[#e23b5f] text-white text-[10px] font-black tracking-widest uppercase py-2.5 rounded-sm transition-all duration-300 cursor-pointer"
              >
                SUBSCRIBE NOW / ይመዝገቡ
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-[9px] text-stone-400 hover:text-stone-600 uppercase font-black tracking-wider mt-2 block mx-auto cursor-pointer"
              >
                Maybe Later / ሌላ ጊዜ
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
