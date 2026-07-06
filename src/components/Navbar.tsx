/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShoppingBag, Search, Heart, User, Sparkles, Menu, X, Instagram, Facebook, Youtube } from 'lucide-react';
import { TRANSLATIONS, Language } from '../translations';
import { UserProfile } from '../authService';

const logoImg = "/src/assets/images/hawlet_new_logo_1782190913429.jpg";

const Tiktok = ({ size = 11, className = "" }: { size?: number; className?: string }) => (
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

const Imo = ({ size = 11, className = "" }: { size?: number; className?: string }) => (
  <span className={`inline-flex items-center justify-center font-black rounded-xs bg-[#00a2ed] text-white select-none ${className}`} style={{ fontSize: `${size - 3}px`, width: `${size + 2}px`, height: `${size + 2}px`, lineHeight: 1 }}>
    imo
  </span>
);

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onSearchChange: (search: string) => void;
  searchValue: string;
  onCategorySelect: (category: string) => void;
  selectedCategory: string;
  onNavigateToSection: (section: string) => void;
  onOpenAdmin: () => void;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  socialLinks: { instagram: string; facebook: string; tiktok: string; imo?: string };
  logoUrl?: string;
  onOpenAuth: () => void;
  currentUser: UserProfile | null;
}

export default function Navbar({
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onSearchChange,
  searchValue,
  onCategorySelect,
  selectedCategory,
  onNavigateToSection,
  onOpenAdmin,
  lang,
  onLanguageChange,
  socialLinks,
  logoUrl,
  onOpenAuth,
  currentUser
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearchInput, setShowSearchInput] = useState(false);

  const t = TRANSLATIONS[lang];

  const menuLinks = [
    { name: t.home, action: () => { onCategorySelect("all"); onNavigateToSection("hero-carousel"); } },
    { name: t.collection, action: () => { onNavigateToSection("products-catalog"); } },
    { name: t.reviews, action: () => { onNavigateToSection("reviews-section"); } },
    { name: t.blog, action: () => { onNavigateToSection("blog-section"); } },
    { name: t.aboutUs, action: () => { onNavigateToSection("about-section"); } },
    { name: t.systemManagement, action: onOpenAdmin }
  ];

  const categories = [
    { id: "all", name: t.allPieces },
    { id: "plain-abayas", name: t.plainAbayas },
    { id: "modest-dresses", name: t.modestDresses },
    { id: "occasional-wear", name: t.occasionalWear }
  ];

  return (
    <nav className="sticky top-0 bg-[#fff0f3]/95 backdrop-blur-md border-b border-pink-200/50 z-40 transition-all select-none" id="main-navigation">
      {/* Social and Profile micro Bar (Top-most) */}
      <div className="bg-[#ffe5ec]/60 border-b border-pink-200/30 py-1.5 px-4 md:px-8 hidden sm:flex justify-between items-center text-[10px] font-sans text-pink-700 uppercase tracking-[0.15em]">
        <div className="flex space-x-4 items-center">
          <span className="font-extrabold text-pink-800 tracking-wider font-sans">{t.followUs}:</span>
          <a
            href={socialLinks.instagram}
            target="_blank"
            rel="noreferrer"
            className="hover:text-pink-500 transition-colors"
            title="Follow on Instagram"
            aria-label="Instagram link"
          >
            <Instagram size={11} />
          </a>
          <a
            href={socialLinks.facebook}
            target="_blank"
            rel="noreferrer"
            className="hover:text-pink-500 transition-colors"
            title="Follow on Facebook"
            aria-label="Facebook link"
          >
            <Facebook size={11} />
          </a>
          <a
            href={socialLinks.tiktok}
            target="_blank"
            rel="noreferrer"
            className="hover:text-pink-500 transition-colors"
            title="Follow on TikTok"
            aria-label="TikTok link"
          >
            <Tiktok size={11} />
          </a>
          {socialLinks.imo && (
            <a
              href={socialLinks.imo}
              target="_blank"
              rel="noreferrer"
              className="hover:text-pink-500 transition-colors flex items-center"
              title="Follow on Imo"
              aria-label="Imo link"
            >
              <Imo size={11} />
            </a>
          )}
        </div>
        <div className="flex items-center space-x-1.5">
          <Sparkles size={11} className="text-pink-400" />
          <span className="font-bold tracking-wider text-pink-800">{t.shippingPromo}</span>
        </div>
      </div>

      {/* Main Bar logo and buttons */}
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex justify-between items-center h-16 md:h-24">
          
          {/* Menu activator button (Always visible on desktop and mobile) */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-stone-850 hover:text-stone-950 p-2 focus:outline-none cursor-pointer mr-2 sm:mr-0"
            aria-label="Toggle menu drawer"
            id="mobile-menu-trigger"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Left-aligned Group: Brand Logo & Title, and Search Bar */}
          <div className="flex items-center space-x-3.5 md:space-x-10 lg:space-x-12 flex-1 justify-center sm:justify-start">
            {/* Logo Brand Title with New Logo Icon & Elegant Typography */}
            <div className="flex items-center">
              <button
                onClick={() => { onCategorySelect("all"); onNavigateToSection("hero-carousel"); }}
                className="group flex items-center space-x-2.5 sm:space-x-3.5 focus:outline-none cursor-pointer"
                id="brand-logo"
              >
                <div className="w-8 h-8 sm:w-11 sm:h-11 md:w-16 md:h-16 rounded-full border border-[#ff4d6d]/20 overflow-hidden shrink-0 shadow-sm relative bg-white flex items-center justify-center transition-transform group-hover:scale-105 duration-200">
                  <img
                    src={logoUrl || logoImg}
                    alt="Hawlet Collection Logo Icon"
                    className="w-full h-full object-cover rounded-full"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="flex flex-col items-start leading-none text-left">
                  <span className="text-[#c9184a] group-hover:text-[#ff4d6d] font-editorial italic text-[15px] min-[360px]:text-[17px] min-[400px]:text-[18px] sm:text-2xl md:text-3.5xl tracking-[0.01em] leading-tight font-normal transition-colors duration-200 whitespace-nowrap capitalize">
                    Hawlet Collection
                  </span>
                  <span className="text-[7.5px] min-[360px]:text-[8.5px] sm:text-[10px] md:text-[11px] font-sans font-extrabold tracking-[0.15em] sm:tracking-[0.35em] text-[#ff8fab] uppercase mt-0.5 sm:mt-1 select-none whitespace-nowrap">
                    {t.brandLabel}
                  </span>
                </div>
              </button>
            </div>

            {/* Search bar helper button (Left side next to Logo on large screens) */}
            <div className="hidden sm:flex items-center space-x-2 relative w-60 md:w-72">
              <Search size={15} className="text-stone-400 absolute left-3 z-10" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchValue}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  onNavigateToSection("products-catalog");
                }}
                className="w-full text-xs font-sans font-medium bg-sand-50 hover:bg-stone-105 border border-stone-200 focus:border-stone-400 focus:bg-white pl-8 pr-4 py-2.5 rounded-sm focus:outline-none transition-all placeholder:text-stone-400"
                id="search-input-field"
              />
            </div>
          </div>

          {/* Icons Deck (Right Side of Brand Title) */}
          <div className="flex items-center space-x-1.5 min-[360px]:space-x-2 sm:space-x-4 justify-end">
            {/* Mobile search toggle */}
            <button
              onClick={() => setShowSearchInput(!showSearchInput)}
              className="sm:hidden text-stone-700 hover:text-stone-950 p-2 transition-colors relative focus:outline-none"
              aria-label="Toggle search input"
              id="mobile-search-toggle"
            >
              <Search size={18} />
            </button>



            {/* Profile trigger */}
            <button
              onClick={onOpenAuth}
              className="hidden sm:inline-flex text-stone-700 hover:text-stone-950 p-1.5 transition-colors relative focus:outline-none cursor-pointer"
              title={currentUser ? `Logged in as ${currentUser.displayName || 'User'}` : "Your Account Profile"}
              aria-label="View user profile account settings"
              id="profile-trigger-btn"
            >
              {currentUser ? (
                currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt=""
                    className="w-5 h-5 rounded-full object-cover border border-[#C8A46B]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-[#801325] text-white flex items-center justify-center text-[9px] font-bold uppercase border border-[#C8A46B]">
                    {currentUser.displayName ? currentUser.displayName[0] : "U"}
                  </div>
                )
              ) : (
                <User size={18} />
              )}
            </button>

            {/* Wishlist triggers with heart counter */}
            <button
              onClick={onOpenWishlist}
              className="text-stone-700 hover:text-stone-950 p-1.5 transition-colors relative focus:outline-none cursor-pointer"
              title="View Wishlisted Designs"
              aria-label="Open wishlist"
              id="wishlist-trigger-btn"
            >
              <Heart size={18} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-600 text-white font-sans text-[8px] font-black px-1.5 py-0.5 rounded-full min-w-[15px] text-center shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart trigger with bag counter */}
            <button
              onClick={onOpenCart}
              className="text-stone-700 hover:text-stone-950 p-1.5 transition-colors relative focus:outline-none cursor-pointer"
              title="Open Shopping Bag Drawer"
              aria-label="Open shopping cart bag drawer"
              id="cart-trigger-btn"
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-stone-900 text-white font-sans text-[8px] font-black px-1.5 py-0.5 rounded-full min-w-[15px] text-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile View Input field */}
        {showSearchInput && (
          <div className="sm:hidden pb-3 px-1">
            <div className="relative">
              <Search size={14} className="text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchValue}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  onNavigateToSection("products-catalog");
                }}
                className="w-full text-xs font-sans font-medium bg-sand-50 border border-stone-200 focus:border-stone-400 focus:bg-white px-8 py-2 rounded-sm focus:outline-none"
                id="search-input-field-mobile"
              />
            </div>
          </div>
        )}

        {/* Main Desktop Center Navigation Links (Home, Collection, reviews, Blog...) */}
        <div className="hidden sm:flex border-t border-stone-200/40 justify-center items-center h-14 text-[11px] font-sans uppercase tracking-[0.2em] font-medium select-none">
          <ul className="flex space-x-12 items-center">
            {menuLinks.map((link, idx) => (
              <li key={idx}>
                <button
                  onClick={link.action}
                  className="relative text-stone-600 hover:text-[#801325] transition-all duration-300 py-2 px-0.5 cursor-pointer focus:outline-none font-sans font-medium tracking-[0.18em] text-[10.5px] lg:text-[11.5px] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-0 hover:after:w-full after:h-[1.2px] after:bg-[#801325] after:transition-all after:duration-350 after:ease-out"
                  id={`nav-link-${link.name.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  {link.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Sub Category Filters Bar (All, Plain, Modest, Occasional...) */}
      <div className="bg-white border-t border-b border-stone-200/40 py-4.5 block select-none">
        <div className="max-w-7xl mx-auto px-4 md:px-8 overflow-x-auto scrollbar-none flex justify-center space-x-4 text-xs md:text-sm tracking-[0.05em] font-medium">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                onCategorySelect(cat.id);
                onNavigateToSection("products-catalog");
              }}
              className={`px-7 py-2.5 border transition-all duration-300 ease-out text-center focus:outline-none whitespace-nowrap cursor-pointer rounded-full font-serif font-medium italic text-xs sm:text-sm md:text-[14.5px] tracking-[0.05em] ${
                selectedCategory === cat.id
                  ? 'bg-[#801325] border-[#801325] text-white shadow-md font-semibold scale-[1.03]'
                  : 'bg-white text-stone-600 border-stone-200 hover:text-[#801325] hover:border-[#801325] hover:bg-[#fff5f6] font-medium'
              }`}
              id={`cat-filter-${cat.id}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Slide-out Sidebar Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-55 flex font-sans">
          <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-4/5 max-w-sm bg-stone-950 text-white h-full flex flex-col p-6 shadow-2xl z-10 animate-slideRight">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-5 top-5 text-stone-400 hover:text-white p-1 cursor-pointer"
              aria-label="Close mobile sidebar menu"
              id="mobile-sidebar-close"
            >
              <X size={18} />
            </button>

            <span className="text-[#ff8fab] font-editorial italic text-2xl capitalize tracking-[0.05em] mb-4 select-none block text-left">
              Hawlet Collection
            </span>

            {/* Mobile Sidebar Auth/Profile Status */}
            <div className="mb-6 pb-6 border-b border-stone-850 text-left flex items-center space-x-3">
              {currentUser ? (
                <>
                  <div className="w-9 h-9 rounded-full bg-pink-900 border border-pink-500/30 flex items-center justify-center font-serif text-white text-sm font-bold uppercase overflow-hidden shrink-0">
                    {currentUser.photoURL ? (
                      <img src={currentUser.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      currentUser.displayName ? currentUser.displayName[0] : "U"
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] text-stone-500 font-sans tracking-wider uppercase font-bold leading-none">Welcome back</span>
                    <span className="text-xs font-semibold text-white tracking-wide truncate mt-0.5">{currentUser.displayName || 'Client'}</span>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuth();
                      }}
                      className="text-[9px] text-[#ff8fab] hover:text-[#ff4d6d] font-sans tracking-wider uppercase font-black mt-1 text-left focus:outline-none cursor-pointer"
                    >
                      MANAGE ACCOUNT
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-9 h-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 shrink-0">
                    <User size={16} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] text-stone-500 font-sans tracking-wider uppercase font-bold leading-none">Guest Shopper</span>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuth();
                      }}
                      className="text-[9.5px] text-[#ff8fab] hover:text-[#ff4d6d] font-sans tracking-widest uppercase font-black mt-1.5 text-left focus:outline-none cursor-pointer"
                    >
                      SIGN IN / REGISTER
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Menu options list */}
            <ul className="text-left space-y-5 text-xs uppercase tracking-[0.2em] font-medium font-sans">
              {menuLinks.map((link, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      link.action();
                    }}
                    className="hover:text-amber-200 transition-colors py-1 block text-left cursor-pointer"
                    id={`mobile-nav-link-${link.name.replace(/\s+/g, '-').toLowerCase()}`}
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>

            {/* Simple accessories category shortcut tags */}
            <div className="mt-12 text-left pt-6 border-t border-stone-900">
              <span className="text-[10px] text-stone-400 font-medium block uppercase tracking-[0.25em] mb-4">SHOP TYPES</span>
              <ul className="space-y-4 text-[11px] font-medium text-stone-400 font-sans">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onCategorySelect(cat.id);
                        onNavigateToSection("products-catalog");
                      }}
                      className="hover:text-amber-100 transition-all text-left block cursor-pointer"
                      id={`mobile-cat-${cat.id}`}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer coordinates */}
            <div className="mt-auto text-stone-500 text-[10px] text-left pt-6 border-t border-stone-900 uppercase tracking-wider font-medium">
              <p className="text-stone-400 mb-1">Addis Ababa, Ethiopia</p>
              <p>Email: contact@hawletcollection.com</p>
              <p className="mt-2 text-[9px] text-stone-600">© 2026 Hawlet Collection couture.</p>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
