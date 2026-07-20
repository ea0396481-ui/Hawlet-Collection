/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Check, Instagram, Facebook, Shield, Award, Sparkles, Receipt, Star } from 'lucide-react';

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
  <span className={`inline-flex items-center justify-center font-bold rounded-full bg-[#00a2ed] text-white select-none ${className}`} style={{ fontSize: `${size - 4}px`, width: `${size + 8}px`, height: `${size + 8}px`, lineHeight: 1 }}>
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
    <footer className="relative bg-luxury-bg text-text-primary overflow-hidden font-sans border-t border-luxury-border/60" id="main-footer">
      {/* Subtle background decorative luxury overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(212,175,55,0.08),transparent_60%)] pointer-events-none" />

      {/* Trust & Unique Brand Features Banner inside Footer */}
      <div className="border-b border-luxury-border/40 bg-white/70 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          
          <div className="flex items-start space-x-4 p-5 rounded-[16px] hover:bg-luxury-bg/30 transition-all duration-300 group">
            <span className="p-3 rounded-full bg-luxury-bg text-luxury-burgundy border border-luxury-border group-hover:bg-luxury-burgundy group-hover:text-white group-hover:border-luxury-burgundy transition-all duration-300">
              <Award size={18} />
            </span>
            <div>
              <h5 className="text-[12px] font-btn font-bold text-text-primary uppercase tracking-widest flex items-center gap-1">
                Premium Grade Fabrics
              </h5>
              <p className="text-[11.5px] text-text-secondary mt-1 leading-relaxed">Our boutique pieces are made of authenticated premium Nida textile weaves and pure imported crepe drapes.</p>
            </div>
          </div>

          <div className="flex items-start space-x-4 p-5 rounded-[16px] hover:bg-luxury-bg/30 transition-all duration-300 group">
            <span className="p-3 rounded-full bg-luxury-bg text-luxury-burgundy border border-luxury-border group-hover:bg-luxury-burgundy group-hover:text-white group-hover:border-luxury-burgundy transition-all duration-300">
              <Sparkles size={18} />
            </span>
            <div>
              <h5 className="text-[12px] font-btn font-bold text-text-primary uppercase tracking-widest">Bespoke Couture Fitting</h5>
              <p className="text-[11.5px] text-text-secondary mt-1 leading-relaxed">Tailored designs made to accommodate diverse modest lengths with absolute precision and elegant flow.</p>
            </div>
          </div>

          <div className="flex items-start space-x-4 p-5 rounded-[16px] hover:bg-luxury-bg/30 transition-all duration-300 group">
            <span className="p-3 rounded-full bg-luxury-bg text-luxury-burgundy border border-luxury-border group-hover:bg-luxury-burgundy group-hover:text-white group-hover:border-luxury-burgundy transition-all duration-300">
              <Shield size={18} />
            </span>
            <div>
              <h5 className="text-[12px] font-btn font-bold text-text-primary uppercase tracking-widest">Direct Courier Drop</h5>
              <p className="text-[11.5px] text-text-secondary mt-1 leading-relaxed">Prompt delivery within Addis Ababa limits and guaranteed shipping across domestic zones.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14">
        
        {/* Column 1: Brand & Socials (Span 4) */}
        <div className="md:col-span-4 text-left font-sans flex flex-col justify-between">
          <div className="space-y-5">
            <div className="select-none inline-block">
              <span className="font-editorial text-2xl tracking-[0.15em] font-light text-text-primary block">
                HAWLET
              </span>
              <span className="text-[9.5px] font-btn font-bold text-luxury-burgundy tracking-[0.3em] uppercase block">
                COLLECTION
              </span>
            </div>
            
            <p className="text-text-secondary font-sans text-[12.5px] leading-relaxed max-w-sm">
              Discover unique modest couture designs created for elegant expression, modesty, and unparalleled craftsmanship. Handpicked directly for clients cherishing high-quality modest attire in Ethiopia.
            </p>

            {/* Micro-interactive social boxes */}
            <div>
              <p className="text-[10px] text-text-secondary font-btn font-bold uppercase tracking-widest mt-5 mb-3">
                Connect With Us
              </p>
              <div className="flex items-center space-x-3" id="footer-social-links-container">
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-white border border-luxury-border hover:border-soft-gold hover:bg-luxury-burgundy text-text-secondary hover:text-white flex items-center justify-center transition-all duration-300 active:scale-95 shadow-sm group"
                  title="Official Instagram Page"
                  aria-label="Instagram Link"
                >
                  <Instagram size={14} className="group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 text-text-secondary group-hover:text-white" />
                </a>
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-white border border-luxury-border hover:border-soft-gold hover:bg-luxury-burgundy text-text-secondary hover:text-white flex items-center justify-center transition-all duration-300 active:scale-95 shadow-sm group"
                  title="Official Facebook Page"
                  aria-label="Facebook Link"
                >
                  <Facebook size={14} className="group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 text-text-secondary group-hover:text-white" />
                </a>
                <a
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-white border border-luxury-border hover:border-soft-gold hover:bg-luxury-burgundy text-text-secondary hover:text-white flex items-center justify-center transition-all duration-300 active:scale-95 shadow-sm group"
                  title="Official TikTok Page"
                  aria-label="TikTok Link"
                >
                  <Tiktok size={14} className="group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 text-text-secondary group-hover:text-white" />
                </a>
                {socialLinks.imo && (
                  <a
                    href={socialLinks.imo}
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-full bg-white border border-luxury-border hover:border-soft-gold hover:bg-luxury-burgundy text-text-secondary hover:text-white flex items-center justify-center transition-all duration-300 active:scale-95 shadow-sm group"
                    title="Official Imo Link"
                    aria-label="Imo Link"
                  >
                    <Imo size={14} className="group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 text-text-secondary group-hover:text-white" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Info (Span 2) */}
        <div className="md:col-span-2 text-left font-sans select-none">
          <h4 className="text-[11px] font-btn font-extrabold tracking-widest text-luxury-burgundy uppercase mb-6 relative inline-block">
            INFORMATION
            <span className="absolute bottom-[-6px] left-0 w-8 h-[1.5px] bg-soft-gold" />
          </h4>
          <ul className="space-y-3.5 text-[12px] font-semibold text-text-secondary">
            <li>
              <a href="#returns" className="hover:text-luxury-burgundy transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-luxury-burgundy transition-all duration-300" />
                <span>Returns Policy</span>
              </a>
            </li>
            <li>
              <a href="#shipping" className="hover:text-luxury-burgundy transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-luxury-burgundy transition-all duration-300" />
                <span>Shipping Policy</span>
              </a>
            </li>
            <li>
              <a href="#privacy" className="hover:text-luxury-burgundy transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-luxury-burgundy transition-all duration-300" />
                <span>Privacy Guidelines</span>
              </a>
            </li>
            <li>
              <a href="#terms" className="hover:text-luxury-burgundy transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-luxury-burgundy transition-all duration-300" />
                <span>Terms of Service</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Column 3: Customer Care (Span 2) */}
        <div className="md:col-span-2 text-left font-sans select-none">
          <h4 className="text-[11px] font-btn font-extrabold tracking-widest text-luxury-burgundy uppercase mb-6 relative inline-block">
            CUSTOMER CARE
            <span className="absolute bottom-[-6px] left-0 w-8 h-[1.5px] bg-soft-gold" />
          </h4>
          <ul className="space-y-3.5 text-[12px] font-semibold text-text-secondary">
            <li>
              <a href="#faqs" className="hover:text-luxury-burgundy transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-luxury-burgundy transition-all duration-300" />
                <span>FAQs &amp; Help</span>
              </a>
            </li>
            <li>
              <a href="#sizechart" className="hover:text-luxury-burgundy transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-luxury-burgundy transition-all duration-300" />
                <span>Size Guidelines</span>
              </a>
            </li>
            <li>
              <a href="#track" className="hover:text-luxury-burgundy transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-luxury-burgundy transition-all duration-300" />
                <span>Track Packages</span>
              </a>
            </li>
            <li>
              <a href="#customs" className="hover:text-luxury-burgundy transition-colors flex items-center space-x-1 group">
                <span className="w-0 group-hover:w-1.5 h-[1.5px] bg-luxury-burgundy transition-all duration-300" />
                <span>Custom Embroidery</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact details Coordinates (Span 4) with 16px rounded corners */}
        <div className="md:col-span-4 text-left font-sans pb-4">
          <h4 className="text-[11px] font-btn font-extrabold tracking-widest text-luxury-burgundy uppercase mb-6 relative inline-block">
            BOUTIQUE FLAGSHIP ATELIER
            <span className="absolute bottom-[-6px] left-0 w-8 h-[1.5px] bg-soft-gold" />
          </h4>
          
          <div className="bg-white border border-luxury-border/80 rounded-[16px] p-6 space-y-4 shadow-elegant hover:shadow-elegant-lg transition-all duration-500">
            <div className="flex items-start">
              <MapPin size={16} className="mr-3 text-luxury-burgundy shrink-0 mt-0.5" />
              <div className="text-[12.5px] space-y-1">
                <p className="font-btn font-bold text-text-primary uppercase tracking-wide">Addis Ababa Head Office</p>
                <p className="text-text-secondary leading-relaxed font-sans">
                  ሀዉለት ጋ / Hawlet Collection <br /> 📍ቤተል ተቅዋ መስጂድ ወረድ ብሎ (AJ ሞል ቁጥር 113)
                </p>
              </div>
            </div>

            <div className="flex items-center border-t border-luxury-border/30 pt-3.5">
              <Phone size={15} className="mr-3 text-luxury-burgundy shrink-0" />
              <div className="text-xs">
                <p className="text-[9px] text-text-secondary/60 font-btn font-bold uppercase tracking-widest">Hotline Representative</p>
                <p className="text-text-primary font-bold select-all tracking-wider font-btn text-[12.5px]">0933128518 {telebirrNumber ? ` / ${telebirrNumber}` : ''}</p>
              </div>
            </div>

            {telegramRecipient && (
              <div className="flex items-center border-t border-luxury-border/30 pt-3.5">
                <Send size={15} className="mr-3 text-luxury-burgundy shrink-0" />
                <div className="text-xs">
                  <p className="text-[9px] text-text-secondary/60 font-btn font-bold uppercase tracking-widest">Telegram Order Contact</p>
                  <p className="text-text-primary font-semibold select-all font-btn text-[12.5px]">@{telegramRecipient}</p>
                </div>
              </div>
            )}

            {cbeAccount && (
              <div className="flex items-center border-t border-luxury-border/30 pt-3.5">
                <Receipt size={15} className="mr-3 text-luxury-burgundy shrink-0" />
                <div className="text-xs">
                  <p className="text-[9px] text-text-secondary/60 font-btn font-bold uppercase tracking-widest">CBE Bank Account</p>
                  <p className="text-luxury-burgundy font-bold select-all tracking-wider font-btn text-[12.5px]">{cbeAccount}</p>
                </div>
              </div>
            )}

            <div className="flex items-center border-t border-luxury-border/30 pt-3.5">
              <Mail size={15} className="mr-3 text-luxury-burgundy shrink-0" />
              <div className="text-xs">
                <p className="text-[9px] text-text-secondary/60 font-btn font-bold uppercase tracking-widest">Electronic Inquiries</p>
                <p className="text-text-primary select-all font-medium font-mono">contact@hawletcollection.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Standalone Elegant Contact Form Container Section styled like highly professional boxes */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white border border-luxury-border/80 rounded-[16px] p-6 md:p-8 relative overflow-hidden shadow-elegant" id="footer-contact-box">
          <div className="absolute top-0 right-0 w-24 h-24 bg-soft-gold/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Form Left Side Headers */}
            <div className="lg:col-span-5 text-left space-y-3">
              <span className="text-[9px] font-btn font-extrabold tracking-widest text-luxury-burgundy bg-rose-pink/10 px-3 py-1 rounded-md border border-rose-pink/20 inline-block uppercase">
                Assistance &amp; Styling Concierge
              </span>
              <h3 className="text-xl md:text-2xl font-editorial font-light text-text-primary uppercase leading-tight">
                Have questions or custom orders?
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed font-sans">
                Submit an inquiry directly to our boutique showroom team. We assist in styling recommendations, length selections, and express shipping arrangements across Ethiopia.
              </p>
            </div>

            {/* Form Right Side Interactive Inputs */}
            <div className="lg:col-span-7" id="footer-contact-form-col">
              {sent ? (
                <div className="p-8 bg-emerald-50/50 border border-emerald-200 rounded-lg flex flex-col items-center justify-center text-center space-y-3 animate-fadeIn" id="footer-contact-success">
                  <div className="w-10 h-10 rounded-full bg-emerald-100/80 border border-emerald-500/40 flex items-center justify-center text-emerald-600 shadow-sm">
                    <Check size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-btn font-bold tracking-widest uppercase text-text-primary">Inquiry Sent Successfully</h4>
                    <p className="text-[11px] text-text-secondary mt-1">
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
                        className={`w-full text-xs font-medium px-4 py-3 bg-white text-text-primary border rounded-lg focus:outline-none transition-all duration-300 placeholder:text-text-secondary/40 ${
                          focusedField === 'name' 
                            ? 'border-luxury-burgundy ring-1 ring-luxury-burgundy/30' 
                            : 'border-luxury-border hover:border-luxury-burgundy'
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
                        className={`w-full text-xs font-medium px-4 py-3 bg-white text-text-primary border rounded-lg focus:outline-none transition-all duration-300 placeholder:text-text-secondary/40 ${
                          focusedField === 'email' 
                            ? 'border-luxury-burgundy ring-1 ring-luxury-burgundy/30' 
                            : 'border-luxury-border hover:border-luxury-burgundy'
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
                      placeholder="Write your customized inquiry, sizing desires or abaya code..."
                      className={`w-full text-xs font-medium px-4 py-3 bg-white text-text-primary border rounded-lg focus:outline-none transition-all duration-300 resize-none placeholder:text-text-secondary/40 ${
                        focusedField === 'message' 
                          ? 'border-luxury-burgundy ring-1 ring-luxury-burgundy/30' 
                          : 'border-luxury-border hover:border-luxury-burgundy'
                      }`}
                      id="footer-contact-message-input"
                    />
                  </div>

                  {/* Premium Action Submit Button - 52px high */}
                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className="bg-luxury-burgundy hover:bg-soft-gold text-white hover:text-luxury-burgundy text-[11px] font-btn font-extrabold tracking-widest uppercase h-[52px] px-8 rounded-full shadow-elegant transition-all active:scale-98 flex items-center space-x-2.5 duration-300 cursor-pointer border border-luxury-burgundy hover:border-soft-gold"
                      id="footer-contact-submit-btn"
                    >
                      <span>TRANSMIT INQUIRY</span>
                      <Send size={11} className="stroke-[2.5]" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal bar + payment option simulation */}
      <div className="border-t border-luxury-border/40 bg-white/40 py-8 px-4 sm:px-6 lg:px-8 select-none relative">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-[11.5px] text-text-secondary font-semibold tracking-wider gap-4">
          
          <div className="space-y-1.5 text-center md:text-left">
            <p className="uppercase text-text-primary font-bold">
              © 2026 Hawlet Collection. All Rights Reserved.
            </p>
            <p className="text-[10.5px] text-text-secondary/70 leading-relaxed font-normal">
              Boutique e-commerce crafted specifically for luxury modest apparel &amp; custom-woven fabrics.
            </p>
          </div>

          {/* SIMULATED PROFESSIONAL LOCAL PAYMENT BADGES (Ethiopian Context) */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="text-[10px] font-btn font-bold uppercase tracking-widest text-luxury-burgundy flex items-center mr-1">
              <Receipt size={11} className="mr-1.5" /> Accepted Payments:
            </span>
            <span className="bg-white border border-luxury-border text-luxury-burgundy text-[9px] font-bold px-3.5 py-1.5 rounded-lg tracking-wider select-none hover:border-soft-gold transition-colors duration-300">
              CBE BIRR
            </span>
            <span className="bg-white border border-luxury-border text-luxury-burgundy text-[9px] font-bold px-3.5 py-1.5 rounded-lg tracking-wider select-none hover:border-soft-gold transition-colors duration-300">
              TELEBIRR
            </span>
            <span className="bg-white border border-luxury-border text-luxury-burgundy text-[9px] font-bold px-3.5 py-1.5 rounded-lg tracking-wider select-none hover:border-soft-gold transition-colors duration-300">
              CASH ON DELIVERY
            </span>
          </div>
        </div>

        {/* Floating Mini Legal Links Row */}
        <div className="max-w-7xl mx-auto border-t border-luxury-border/30 mt-6 pt-5 flex flex-col sm:flex-row items-center justify-between text-[10.5px] text-text-secondary/70 gap-4">
          <div className="flex space-x-4 uppercase font-bold text-[9.5px] tracking-wider">
            <a href="#privacy" className="hover:text-luxury-burgundy transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="#terms" className="hover:text-luxury-burgundy transition-colors">Terms &amp; Conditions</a>
            <span>•</span>
            <a href="#cookies" className="hover:text-luxury-burgundy transition-colors">Cookies Policy</a>
          </div>
          <span className="text-text-secondary/50 font-mono tracking-widest text-[9.5px]">HAWLET_PREMIUM_2.5</span>
        </div>
      </div>
    </footer>
  );
}
