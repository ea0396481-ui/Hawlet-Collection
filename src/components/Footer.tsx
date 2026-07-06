/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Check, Instagram, Facebook, Shield, Award, Sparkles, Receipt } from 'lucide-react';

const Tiktok = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

const Imo = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <span className={`inline-flex items-center justify-center font-black rounded-full bg-[#00a2ed] text-white select-none ${className}`} style={{ fontSize: `${size - 4}px`, width: `${size + 8}px`, height: `${size + 8}px`, lineHeight: 1 }}>
    imo
  </span>
);

interface FooterProps {
  onMessageSent?: (msg: { id: string; name: string; email: string; message: string; date: string }) => void;
  socialLinks: { instagram: string; facebook: string; tiktok: string; imo?: string };
  cbeAccount?: string;
  telebirrNumber?: string;
  telegramRecipient?: string;
}

export default function Footer({ 
  onMessageSent, 
  socialLinks, 
  cbeAccount, 
  telebirrNumber, 
  telegramRecipient 
}: FooterProps) {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) return;

    if (onMessageSent) {
      onMessageSent({
        id: `msg-${Date.now()}`,
        name: formData.name,
        email: formData.email,
        message: formData.message,
        date: new Date().toISOString().split('T')[0]
      });
    }

    setSent(true);
    setFormData({ name: '', email: '', message: '' });
    setTimeout(() => {
      setSent(false);
    }, 4500);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <footer className="relative bg-[#fff2f4] text-stone-800 overflow-hidden font-sans border-t border-[#ffd4dc]" id="main-footer">
      {/* Subtle background decorative luxury grids */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(255,182,193,0.25),transparent_60%)] pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-linear-to-r from-transparent via-[#ff4970]/30 to-transparent pointer-events-none" />

      {/* Trust & Unique Brand Features Banner inside Footer */}
      <div className="border-b border-[#ffe3e8] bg-white/50 py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="flex items-start space-x-4 p-4 rounded-xs hover:bg-[#ffe3e8]/30 transition-all group">
            <span className="p-2.5 rounded-sm bg-[#ffe2e6] text-[#ff4970] group-hover:bg-[#ff4970] group-hover:text-white transition-colors duration-300 animate-pulse">
              <Award size={18} />
            </span>
            <div>
              <h5 className="text-[12px] font-bold text-stone-900 uppercase tracking-widest font-serif italic">Premium Grade Fabrics</h5>
              <p className="text-[11px] text-stone-600 mt-1 leading-normal">Our boutique pieces are made of authenticated premium Nida textile weaves and pure imported crepe drapes.</p>
            </div>
          </div>

          <div className="flex items-start space-x-4 p-4 rounded-xs hover:bg-[#ffe3e8]/30 transition-all group">
            <span className="p-2.5 rounded-sm bg-[#ffe2e6] text-[#ff4970] group-hover:bg-[#ff4970] group-hover:text-white transition-colors duration-300">
              <Sparkles size={18} />
            </span>
            <div>
              <h5 className="text-[12px] font-bold text-stone-900 uppercase tracking-widest font-serif italic">Bespoke Couture Fitting</h5>
              <p className="text-[11px] text-stone-600 mt-1 leading-normal">Tailored designs made to accommodate diverse modest lengths with absolute precision and elegant flow.</p>
            </div>
          </div>

          <div className="flex items-start space-x-4 p-4 rounded-xs hover:bg-[#ffe3e8]/30 transition-all group">
            <span className="p-2.5 rounded-sm bg-[#ffe2e6] text-[#ff4970] group-hover:bg-[#ff4970] group-hover:text-white transition-colors duration-300">
              <Shield size={18} />
            </span>
            <div>
              <h5 className="text-[12px] font-bold text-stone-900 uppercase tracking-widest font-serif italic">Direct Courier Drop</h5>
              <p className="text-[11px] text-stone-600 mt-1 leading-normal">Prompt delivery within Addis Ababa limits and guaranteed shipping across domestic zones.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
        
        {/* Column 1: Brand & Socials (Span 4) */}
        <div className="md:col-span-4 text-left font-sans flex flex-col justify-between">
          <div className="space-y-4">
            <div className="select-none inline-block">
              <span className="font-serif text-[22px] tracking-[0.2em] font-light text-stone-900 block">
                HAWLET
              </span>
              <span className="text-[9px] font-black text-[#ff4970] tracking-[0.35em] uppercase block">
                COLLECTION
              </span>
            </div>
            
            <p className="text-stone-600 font-light font-sans max-w-sm text-[12px] leading-relaxed">
              Discover unique couture designs created for elegant expression, modesty, and unparalleled craftsmanship. Handpicked directly for clients cherishing high-quality modest attire.
            </p>

            {/* Micro-interactive social boxes */}
            <div>
              <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest mt-4 mb-2.5">
                Connect With Us
              </p>
              <div className="flex items-center space-x-3.5" id="footer-social-links-container">
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-white border border-[#ffd4dc] hover:border-[#ff4970] hover:bg-[#ff4970] text-stone-700 hover:text-white flex items-center justify-center transition-all duration-300 active:scale-95 shadow-sm group"
                  title="Official Instagram Page"
                  aria-label="Instagram Link"
                >
                  <Instagram size={15} className="group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 text-stone-700 group-hover:text-white" />
                </a>
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-white border border-[#ffd4dc] hover:border-[#ff4970] hover:bg-[#ff4970] text-stone-700 hover:text-white flex items-center justify-center transition-all duration-300 active:scale-95 shadow-sm group"
                  title="Official Facebook Page"
                  aria-label="Facebook Link"
                >
                  <Facebook size={15} className="group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 text-stone-700 group-hover:text-white" />
                </a>
                <a
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-white border border-[#ffd4dc] hover:border-[#ff4970] hover:bg-[#ff4970] text-stone-700 hover:text-white flex items-center justify-center transition-all duration-300 active:scale-95 shadow-sm group"
                  title="Official TikTok Page"
                  aria-label="TikTok Link"
                >
                  <Tiktok size={15} className="group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 text-stone-700 group-hover:text-white" />
                </a>
                {socialLinks.imo && (
                  <a
                    href={socialLinks.imo}
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-full bg-white border border-[#ffd4dc] hover:border-[#ff4970] hover:bg-[#ff4970] text-stone-700 hover:text-white flex items-center justify-center transition-all duration-300 active:scale-95 shadow-sm group"
                    title="Official Imo Link"
                    aria-label="Imo Link"
                  >
                    <Imo size={15} className="group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 text-stone-700 group-hover:text-white" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Info (Span 2) */}
        <div className="md:col-span-2 text-left font-sans select-none">
          <h4 className="text-[11px] font-black tracking-widest text-[#ff4970] uppercase mb-5 relative inline-block">
            INFORMATION
            <span className="absolute bottom-[-6px] left-0 w-8 h-[1.5px] bg-[#ff4970]" />
          </h4>
          <ul className="space-y-3.5 text-xs font-medium text-stone-600">
            <li>
              <a href="#returns" className="hover:text-[#ff4970] transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-[#ff4970] transition-all duration-300" />
                <span>Returns Policy</span>
              </a>
            </li>
            <li>
              <a href="#shipping" className="hover:text-[#ff4970] transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-[#ff4970] transition-all duration-300" />
                <span>Shipping Policy</span>
              </a>
            </li>
            <li>
              <a href="#privacy" className="hover:text-[#ff4970] transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-[#ff4970] transition-all duration-300" />
                <span>Privacy Guidelines</span>
              </a>
            </li>
            <li>
              <a href="#terms" className="hover:text-[#ff4970] transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-[#ff4970] transition-all duration-300" />
                <span>Terms of Service</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Column 3: Customer Care (Span 2) */}
        <div className="md:col-span-2 text-left font-sans select-none">
          <h4 className="text-[11px] font-black tracking-widest text-[#ff4970] uppercase mb-5 relative inline-block">
            CUSTOMER CARE
            <span className="absolute bottom-[-6px] left-0 w-8 h-[1.5px] bg-[#ff4970]" />
          </h4>
          <ul className="space-y-3.5 text-xs font-medium text-stone-600">
            <li>
              <a href="#faqs" className="hover:text-[#ff4970] transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-[#ff4970] transition-all duration-300" />
                <span>FAQs &amp; Help</span>
              </a>
            </li>
            <li>
              <a href="#sizechart" className="hover:text-[#ff4970] transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-[#ff4970] transition-all duration-300" />
                <span>Size Guidelines</span>
              </a>
            </li>
            <li>
              <a href="#track" className="hover:text-[#ff4970] transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-[#ff4970] transition-all duration-300" />
                <span>Track Packages</span>
              </a>
            </li>
            <li>
              <a href="#customs" className="hover:text-[#ff4970] transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-[#ff4970] transition-all duration-300" />
                <span>Custom Embroidery</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact details Coordinates (Span 4) */}
        <div className="md:col-span-4 text-left font-sans pb-4">
          <h4 className="text-[11px] font-black tracking-widest text-[#ff4970] uppercase mb-5 relative inline-block">
            BOUTIQUE FLAGSHIP ATELIER
            <span className="absolute bottom-[-6px] left-0 w-8 h-[1.5px] bg-[#ff4970]" />
          </h4>
          
          <div className="bg-white border border-[#ffe1e6] rounded-sm p-4.5 space-y-4 shadow-xs hover:shadow-sm transition-all duration-300">
            <div className="flex items-start">
              <MapPin size={16} className="mr-3 text-[#ff4970] shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-extrabold text-stone-900 uppercase tracking-wide">Addis Ababa Head Office</p>
                <p className="text-stone-600 font-light leading-relaxed">
                  ሀዉለት ጋ / Hawlet Collection <br /> 📍ቤተል ተቅዋ መስጂድ ወረድ ብሎ (AJ ሞል ቁጥር 113)
                </p>
              </div>
            </div>

            <div className="flex items-center border-t border-rose-100 pt-3">
              <Phone size={15} className="mr-3 text-[#ff4970] shrink-0" />
              <div className="text-xs">
                <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Hotline Representative</p>
                <p className="text-stone-900 font-bold select-all tracking-wider">0933128518 {telebirrNumber ? ` / ${telebirrNumber}` : ''}</p>
              </div>
            </div>

            {telegramRecipient && (
              <div className="flex items-center border-t border-rose-100 pt-3">
                <Send size={15} className="mr-3 text-[#ff4970] shrink-0" />
                <div className="text-xs">
                  <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Telegram Order Contact</p>
                  <p className="text-stone-900 font-semibold select-all">@{telegramRecipient}</p>
                </div>
              </div>
            )}

            {cbeAccount && (
              <div className="flex items-center border-t border-rose-100 pt-3">
                <Receipt size={15} className="mr-3 text-[#ff4970] shrink-0" />
                <div className="text-xs">
                  <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">CBE Bank Account</p>
                  <p className="text-stone-900 font-bold select-all tracking-wider">{cbeAccount}</p>
                </div>
              </div>
            )}

            <div className="flex items-center border-t border-rose-100 pt-3">
              <Mail size={15} className="mr-3 text-[#ff4970] shrink-0" />
              <div className="text-xs">
                <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Electronic Inquiries</p>
                <p className="text-stone-900 select-all font-semibold font-mono font-sans">contact@hawletcollection.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* NEW: Standalone Elegant Contact Form Container Section styled like highly professional boxes */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12">
        <div className="bg-gradient-to-r from-[#ffeef1] via-[#fffbfb] to-[#ffeef1] border border-[#ffcfd8] rounded-xs p-6 md:p-8 relative overflow-hidden shadow-sm" id="footer-contact-box">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#ff4970]/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Form Left Side Headers */}
            <div className="lg:col-span-5 text-left space-y-3">
              <span className="text-[9px] font-black tracking-widest text-[#e03b5f] bg-[#ffd5de] px-2.5 py-1 rounded-sm border border-rose-200 inline-block">
                Assistance &amp; Styling Concierge
              </span>
              <h3 className="text-lg md:text-xl font-serif text-stone-900 font-normal tracking-wide">
                HAVE QUESTIONS OR CUSTOM ORDER REQUIREMENTS?
              </h3>
              <p className="text-xs text-stone-605 font-light leading-relaxed">
                Submit an inquiry directly to the boutique showroom team. We assist in styling recommendations, length selections, and express shipping arrangements.
              </p>
            </div>

            {/* Form Right Side Interactive Inputs */}
            <div className="lg:col-span-7" id="footer-contact-form-col">
              {sent ? (
                <div className="p-8 bg-emerald-50/50 border border-emerald-200 rounded-xs flex flex-col items-center justify-center text-center space-y-3 animate-fadeIn shadow-sm" id="footer-contact-success">
                  <div className="w-10 h-10 rounded-full bg-emerald-100/80 border border-emerald-500/40 flex items-center justify-center text-emerald-600">
                    <Check size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-black tracking-wider uppercase text-stone-900">Inquiry Sent Successfully</h4>
                    <p className="text-[11px] text-stone-600 mt-1">
                      Our customer representative will review your message & write back or call within 24 hours.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4" id="footer-contact-form">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Name box input */}
                    <div className="relative">
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        onFocus={() => setFocusedField('name')}
                        onBlur={() => setFocusedField(null)}
                        placeholder="Your Full Name *"
                        className={`w-full text-xs font-medium px-4 py-3 bg-white text-stone-900 border rounded-xs focus:outline-none transition-all duration-300 placeholder:text-stone-400 ${
                          focusedField === 'name' 
                            ? 'border-[#ff4970] ring-1 ring-[#ff4970]/30 bg-white' 
                            : 'border-[#ffd3db] hover:border-[#ff4970]'
                        }`}
                        id="footer-contact-name-input"
                      />
                    </div>

                    {/* Email box input */}
                    <div className="relative">
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleInputChange}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        placeholder="Email Address *"
                        className={`w-full text-xs font-medium px-4 py-3 bg-white text-stone-900 border rounded-xs focus:outline-none transition-all duration-300 placeholder:text-stone-400 ${
                          focusedField === 'email' 
                            ? 'border-[#ff4970] ring-1 ring-[#ff4970]/30 bg-white' 
                            : 'border-[#ffd3db] hover:border-[#ff4970]'
                        }`}
                        id="footer-contact-email-input"
                      />
                    </div>
                  </div>

                  {/* Message box input */}
                  <div className="relative">
                    <textarea
                      name="message"
                      required
                      rows={2}
                      value={formData.message}
                      onChange={handleInputChange}
                      onFocus={() => setFocusedField('message')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="Write your customized inquiry, size desires or design code..."
                      className={`w-full text-xs font-medium px-4 py-3 bg-white text-stone-900 border rounded-xs focus:outline-none transition-all duration-300 resize-none placeholder:text-stone-400 ${
                        focusedField === 'message' 
                          ? 'border-[#ff4970] ring-1 ring-[#ff4970]/30 bg-white' 
                          : 'border-[#ffd3db] hover:border-[#ff4970]'
                      }`}
                      id="footer-contact-message-input"
                    />
                  </div>

                  {/* Premium Action Submit Button */}
                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className="bg-stone-950 hover:bg-[#ff4970] text-white text-[10px] font-black tracking-widest uppercase px-8 py-3 rounded-xs shadow-md transition-all active:scale-98 flex items-center space-x-2.5 duration-300 cursor-pointer border border-transparent"
                      id="footer-contact-submit-btn"
                    >
                      <span>TRANSMIT INQUIRY</span>
                      <Send size={11} className="text-[#ff4970]" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal bar + payment option simulation */}
      <div className="border-t border-[#ffe3e8] bg-[#fff5f6] py-8 px-4 md:px-8 select-none relative">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-[11px] text-stone-600 font-medium tracking-wider gap-4">
          
          <div className="space-y-1.5 text-center md:text-left">
            <p className="uppercase text-stone-900 font-bold">
              © 2026 Hawlet Collection. All Rights Reserved.
            </p>
            <p className="text-[10px] text-stone-500 leading-relaxed font-light">
              Boutique system crafted specifically for modest apparel &amp; custom-woven imported crepe fabrics.
            </p>
          </div>

          {/* SIMULATED PROFESSIONAL LOCAL PAYMENT BADGES (Ethiopian Context) */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#ff4970]/80 mr-1.5 flex items-center">
              <Receipt size={10} className="mr-1" /> Accepted payment types:
            </span>
            <span className="bg-white border border-[#ffd4dc] text-[#e03b5f] text-[8px] font-black px-2.5 py-1.5 rounded-xs tracking-wider select-none hover:border-[#ff4970] transition-colors">
              CBE BIRR
            </span>
            <span className="bg-white border border-[#ffd4dc] text-[#e03b5f] text-[8px] font-black px-2.5 py-1.5 rounded-xs tracking-wider select-none hover:border-[#ff4970] transition-colors">
              TELEBIRR
            </span>
            <span className="bg-white border border-[#ffd4dc] text-[#e03b5f] text-[8px] font-black px-2.5 py-1.5 rounded-xs tracking-wider select-none hover:border-[#ff4970] transition-colors">
              CASH ON DELIVERY
            </span>
          </div>
        </div>

        {/* Floating Mini Legal Links Row */}
        <div className="max-w-7xl mx-auto border-t border-stone-200 mt-6 pt-4 flex flex-wrap items-center justify-center md:justify-between text-[10px] text-stone-500 gap-3">
          <div className="flex space-x-4 uppercase font-semibold">
            <a href="#privacy" className="hover:text-[#ff4970] transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="#terms" className="hover:text-[#ff4970] transition-colors">Terms &amp; Conditions</a>
            <span>•</span>
            <a href="#cookies" className="hover:text-[#ff4970] transition-colors">Cookies Policy</a>
          </div>
          <span className="text-stone-400 font-mono tracking-widest">AAST_VER_2.4.9</span>
        </div>
      </div>
    </footer>
  );
}
