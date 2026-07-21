/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Heart, 
  User, 
  Sparkles, 
  Menu, 
  X, 
  Instagram, 
  Facebook, 
  Mic, 
  MicOff, 
  Lock, 
  ChevronDown,
  ChevronRight,
  Sparkle
} from 'lucide-react';
import { TRANSLATIONS, Language } from '../translations';
import { UserProfile } from '../authService';

const logoImg = "/src/assets/images/hawlet_new_logo_1782190913429.jpg";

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
  // Let's pass productsList down to enable instant autocomplete suggestions in the search bar!
  productsList?: any[];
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
  currentUser,
  productsList = []
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchCategory, setSearchCategory] = useState('all');
  
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[lang];

  // Detect scroll status to toggle frosted blur header
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle clicking outside of search suggestions to dismiss them
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Check if current user is an authorized admin
  const isUserAdmin = currentUser?.role === 'admin' || 
    currentUser?.email === 'meymunamohammed85353@gmail.com' || 
    currentUser?.email === 'meymunamohammed853@gmail.com';

  // Specific menu design items requested by the user
  const luxuryMenuLinks = [
    { name: t.home, action: () => { onCategorySelect("all"); onNavigateToSection("hero-carousel"); } },
    { name: "New Arrivals", action: () => { onCategorySelect("all"); onNavigateToSection("products-catalog"); } },
    { name: "Abayas", action: () => { onCategorySelect("plain-abayas"); onNavigateToSection("products-catalog"); } },
    { name: "Hijabs", action: () => { onCategorySelect("hijabs"); onNavigateToSection("products-catalog"); } },
    { name: "Prayer Sets", action: () => { onCategorySelect("prayer-sets"); onNavigateToSection("products-catalog"); } },
    { name: "Collections", action: () => { onNavigateToSection("categories-grid"); } },
    { name: t.reviews, action: () => { onNavigateToSection("reviews-section"); } },
    { name: "About", action: () => { onNavigateToSection("about-section"); } },
    { name: "Contact", action: () => { onNavigateToSection("boutique-footer"); } }
  ];

  // Specific luxury categories requested by user
  const luxuryCategories = [
    { id: "all", name: "All Masterpieces" },
    { id: "plain-abayas", name: "Plain Abayas" },
    { id: "luxury-abayas", name: "Luxury Abayas" },
    { id: "open-abayas", name: "Open Abayas" },
    { id: "prayer-sets", name: "Prayer Sets" },
    { id: "hijabs", name: "Hijabs" },
    { id: "accessories", name: "Accessories" }
  ];

  // Voice recognition search implementation (Web Speech API)
  const handleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search is not supported in this browser. Please type your search query manually.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'am' ? 'am-ET' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      onSearchChange(speechToText);
      onNavigateToSection("products-catalog");
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // Filter products for immediate live search suggestions
  const matchingSuggestions = productsList.filter((p: any) => {
    const catMatch = searchCategory === 'all' || p.category === searchCategory;
    const nameMatch = p.name?.toLowerCase().includes(searchValue.toLowerCase());
    const descMatch = p.description?.toLowerCase().includes(searchValue.toLowerCase());
    const materialMatch = p.zoomMaterial?.toLowerCase().includes(searchValue.toLowerCase());
    return catMatch && (nameMatch || descMatch || materialMatch) && searchValue.trim() !== '';
  }).slice(0, 5); // Limit suggestions to top 5 for luxurious density

  return (
    <nav 
      className={`sticky top-0 z-40 transition-all duration-500 select-none ${
        scrolled 
          ? 'bg-white/95 backdrop-blur-md border-b border-luxury-border shadow-elegant py-2 md:py-3' 
          : 'bg-luxury-bg/90 backdrop-blur-xs border-b border-luxury-border/30 py-4 md:py-5'
      }`} 
      id="main-navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 md:h-18">
          
          {/* Left Side: Mobile Menu Button & Brand Logo */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-luxury-burgundy hover:text-rose-pink p-1.5 focus:outline-none cursor-pointer transition-colors"
              aria-label="Toggle menu drawer"
              id="mobile-menu-trigger"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Brand Logo & Title */}
            <button
              onClick={() => { onCategorySelect("all"); onNavigateToSection("hero-carousel"); }}
              className="group flex items-center space-x-3 focus:outline-none cursor-pointer text-left"
              id="brand-logo"
            >
              <div className="w-10 h-10 md:w-14 md:h-14 rounded-full border border-luxury-border overflow-hidden shrink-0 shadow-elegant bg-white flex items-center justify-center transition-transform group-hover:scale-105 duration-300">
                <img
                  src={logoUrl || logoImg}
                  alt="Hawlet Collection Logo"
                  className="w-full h-full object-cover rounded-full"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="flex flex-col">
                <h1 className="text-luxury-burgundy font-editorial text-lg md:text-2xl font-medium tracking-wide transition-colors group-hover:text-rose-pink duration-300 leading-tight">
                  Hawlet Collection
                </h1>
                <span className="text-[9px] font-btn font-semibold tracking-[0.25em] text-soft-gold uppercase leading-none mt-1">
                  {t.brandLabel}
                </span>
              </div>
            </button>
          </div>

          {/* Center Column: Extended, Rounded-Full Luxury Search Bar with Built-in Categories */}
          <div ref={suggestionsRef} className="hidden lg:flex items-center relative flex-1 max-w-xl mx-8 font-sans">
            <div className="flex items-center w-full bg-white border border-luxury-border hover:border-rose-pink focus-within:border-luxury-burgundy focus-within:ring-1 focus-within:ring-luxury-burgundy rounded-full pl-4 pr-1 py-1 shadow-elegant transition-all duration-300">
              
              {/* Category Search Dropdown */}
              <div className="relative border-r border-luxury-border/60 pr-2">
                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="text-[11px] font-btn tracking-wider uppercase text-text-secondary bg-transparent py-1.5 pl-1 pr-6 cursor-pointer focus:outline-none appearance-none rounded-none"
                >
                  <option value="all">All Items</option>
                  <option value="plain-abayas">Plain Abayas</option>
                  <option value="luxury-abayas">Luxury Abayas</option>
                  <option value="open-abayas">Open Abayas</option>
                  <option value="prayer-sets">Prayer Sets</option>
                  <option value="hijabs">Hijabs</option>
                  <option value="accessories">Accessories</option>
                </select>
                <ChevronDown size={10} className="text-text-secondary absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Search input field */}
              <div className="flex-1 flex items-center relative pl-3">
                <Search size={14} className="text-text-secondary absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Find modest elegance..."
                  value={searchValue}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setShowSuggestions(true);
                    onNavigateToSection("products-catalog");
                  }}
                  className="w-full text-xs font-sans font-medium text-text-primary pl-8 pr-12 py-1.5 focus:outline-none placeholder:text-text-secondary/60"
                  id="search-input-field"
                />

                {/* Voice search action button */}
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  className={`absolute right-3 p-1.5 rounded-full transition-all duration-300 ${
                    isListening 
                      ? 'bg-rose-pink text-white animate-pulse shadow-md scale-110' 
                      : 'text-text-secondary hover:text-luxury-burgundy'
                  }`}
                  title="Search by Voice (Amharic or English)"
                  aria-label="Voice search"
                >
                  <Mic size={13} />
                </button>
              </div>
            </div>

            {/* Smart Search Suggestions Dropdown Overlay */}
            {showSuggestions && matchingSuggestions.length > 0 && (
              <div className="absolute top-[110%] left-0 right-0 bg-white border border-luxury-border rounded-xl shadow-elegant-lg overflow-hidden z-50 py-2 animate-fadeIn max-h-96">
                <div className="px-4 py-1.5 text-[10px] font-btn uppercase tracking-widest text-text-secondary border-b border-luxury-border/40 flex justify-between items-center">
                  <span>Suggested Masterpieces</span>
                  <Sparkle size={10} className="text-soft-gold animate-spin" />
                </div>
                <div className="divide-y divide-luxury-border/30">
                  {matchingSuggestions.map((item: any) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSearchChange(item.name);
                        setShowSuggestions(false);
                        onNavigateToSection("products-catalog");
                      }}
                      className="w-full px-4 py-3 flex items-center space-x-3 text-left hover:bg-luxury-bg/50 transition-colors"
                    >
                      <div className="w-10 h-12 rounded bg-luxury-bg overflow-hidden border border-luxury-border/40 shrink-0">
                        <img 
                          src={item.imageUrl || item.image} 
                          alt="" 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold text-text-primary truncate">{item.name}</h4>
                        <span className="text-[10px] font-medium text-soft-gold capitalize tracking-wider">{item.category?.replace('-', ' ')}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs font-bold text-luxury-burgundy font-btn">Br {item.price?.toLocaleString()}</span>
                        {item.isSale && (
                          <div className="text-[9px] text-rose-pink font-semibold uppercase">Sale</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Side: Language, Profile, Wishlist, Cart, and Admin entry */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            
            {/* Language Switch Button */}
            <div className="relative group">
              <button
                onClick={() => onLanguageChange(lang === 'en' ? 'am' : 'en')}
                className="text-xs font-btn uppercase tracking-widest text-luxury-burgundy hover:text-rose-pink border border-luxury-border/60 hover:border-luxury-burgundy rounded-full px-3 py-1 bg-white shadow-elegant transition-all duration-300"
              >
                {lang === 'en' ? 'Amharic' : 'English'}
              </button>
            </div>

            {/* Profile trigger */}
            <button
              onClick={onOpenAuth}
              className="text-luxury-burgundy hover:text-rose-pink p-2 transition-all relative focus:outline-none cursor-pointer hover:scale-105 duration-200"
              title={currentUser ? `Logged in as ${currentUser.displayName || 'User'}` : "Your Account Profile"}
              aria-label="View user profile account settings"
              id="profile-trigger-btn"
            >
              {currentUser ? (
                currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt=""
                    className="w-5 h-5 rounded-full object-cover border border-soft-gold"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-luxury-burgundy text-white flex items-center justify-center text-[9px] font-bold uppercase border border-soft-gold font-btn">
                    {currentUser.displayName ? currentUser.displayName[0] : "U"}
                  </div>
                )
              ) : (
                <User size={20} />
              )}
            </button>

            {/* Wishlist triggers with elegant heart counter */}
            <button
              onClick={onOpenWishlist}
              className="text-luxury-burgundy hover:text-rose-pink p-2 transition-all relative focus:outline-none cursor-pointer hover:scale-105 duration-200"
              title="View Wishlisted Designs"
              aria-label="Open wishlist"
              id="wishlist-trigger-btn"
            >
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 bg-rose-pink text-white font-btn text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-elegant">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart trigger with bag counter */}
            <button
              onClick={onOpenCart}
              className="text-luxury-burgundy hover:text-rose-pink p-2 transition-all relative focus:outline-none cursor-pointer hover:scale-105 duration-200"
              title="Open Shopping Bag Drawer"
              aria-label="Open shopping cart bag drawer"
              id="cart-trigger-btn"
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 bg-luxury-burgundy text-white font-btn text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-elegant">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Hidden Private Entry Lock Trigger - ONLY visible to Admin users */}
            {isUserAdmin && (
              <button
                onClick={onOpenAdmin}
                className="text-soft-gold hover:text-luxury-burgundy p-2 transition-all relative focus:outline-none cursor-pointer animate-pulse"
                title="Open Management Console"
                aria-label="Admin console login link"
              >
                <Lock size={19} className="stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile View Input field */}
        <div className="lg:hidden mt-3 max-w-md mx-auto relative px-1">
          <div className="flex items-center w-full bg-white border border-luxury-border hover:border-rose-pink focus-within:border-luxury-burgundy rounded-full pl-3 pr-1 py-1 shadow-elegant">
            <Search size={14} className="text-text-secondary absolute left-4 pointer-events-none" />
            <input
              type="text"
              placeholder="Search abayas, crepes..."
              value={searchValue}
              onChange={(e) => {
                onSearchChange(e.target.value);
                onNavigateToSection("products-catalog");
              }}
              className="w-full text-xs font-sans font-medium text-text-primary pl-8 pr-10 py-2 focus:outline-none placeholder:text-text-secondary/60 bg-transparent"
              id="search-input-field-mobile"
            />
            {/* Mobile Voice Search Mic */}
            <button
              type="button"
              onClick={handleVoiceSearch}
              className={`p-2 rounded-full mr-1 transition-all ${
                isListening 
                  ? 'bg-rose-pink text-white animate-pulse' 
                  : 'text-text-secondary hover:text-luxury-burgundy'
              }`}
              title="Voice Search"
            >
              <Mic size={13} />
            </button>
          </div>
        </div>

        {/* Desktop Main Horizontal Navigation Links */}
        <div className="hidden lg:flex border-t border-luxury-border/40 justify-center items-center h-12 text-[11px] font-btn uppercase tracking-[0.2em] font-semibold mt-2 select-none">
          <ul className="flex space-x-10 items-center">
            {luxuryMenuLinks.map((link, idx) => (
              <li key={idx}>
                <button
                  onClick={link.action}
                  className="relative text-text-secondary hover:text-luxury-burgundy transition-all duration-300 py-1.5 px-0.5 cursor-pointer focus:outline-none tracking-[0.2em] text-[11px] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-0 hover:after:w-full after:h-[1.5px] after:bg-luxury-burgundy after:transition-all after:duration-300 after:ease-out"
                  id={`nav-link-${link.name.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  {link.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Sub Category Filters Bar (Plain, Luxury, Open, Prayer Sets, Hijabs...) */}
      <div className="bg-[#FFF8FA] border-t border-b border-luxury-border/30 py-3.5 mt-2 overflow-hidden select-none">
        <div className="max-w-7xl mx-auto px-4 md:px-8 overflow-x-auto scrollbar-none flex justify-start sm:justify-center items-center space-x-3.5">
          {luxuryCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                onCategorySelect(cat.id);
                onNavigateToSection("products-catalog");
              }}
              className={`px-5 py-2 border transition-all duration-300 ease-out text-center focus:outline-none whitespace-nowrap cursor-pointer rounded-full font-serif italic text-xs sm:text-sm tracking-wide ${
                selectedCategory === cat.id
                  ? 'bg-luxury-burgundy border-luxury-burgundy text-white shadow-elegant font-semibold scale-[1.02]'
                  : 'bg-white text-text-secondary border-luxury-border/65 hover:text-luxury-burgundy hover:border-luxury-burgundy hover:bg-luxury-bg/30'
              }`}
              id={`cat-filter-${cat.id}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Slide-out Sidebar Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex font-sans">
          <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          
          <div className="relative w-4/5 max-w-sm bg-white text-text-primary h-screen flex flex-col p-6 shadow-elegant-lg z-10 overflow-y-auto animate-slideRight">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-5 top-5 text-text-secondary hover:text-luxury-burgundy p-1 cursor-pointer transition-colors"
              aria-label="Close mobile sidebar menu"
              id="mobile-sidebar-close"
            >
              <X size={20} />
            </button>

            {/* Brand Title */}
            <span className="text-luxury-burgundy font-editorial italic text-2xl font-medium capitalize tracking-[0.05em] mb-4 select-none block text-left">
              Hawlet Collection
            </span>

            {/* Mobile Sidebar Auth/Profile Status */}
            <div className="mb-6 pb-6 border-b border-luxury-border/40 text-left flex items-center space-x-3">
              {currentUser ? (
                <>
                  <div className="w-10 h-10 rounded-full bg-luxury-bg border border-luxury-border flex items-center justify-center font-editorial text-luxury-burgundy text-sm font-bold uppercase overflow-hidden shrink-0">
                    {currentUser.photoURL ? (
                      <img src={currentUser.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      currentUser.displayName ? currentUser.displayName[0] : "U"
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] text-text-secondary font-btn tracking-wider uppercase leading-none">Welcome back</span>
                    <span className="text-xs font-semibold text-text-primary truncate mt-1">{currentUser.displayName || 'Client'}</span>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuth();
                      }}
                      className="text-[9px] text-luxury-burgundy hover:text-rose-pink font-btn tracking-widest uppercase mt-1 text-left focus:outline-none cursor-pointer"
                    >
                      MANAGE ACCOUNT
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-full bg-luxury-bg border border-luxury-border flex items-center justify-center text-text-secondary shrink-0">
                    <User size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] text-text-secondary font-btn tracking-wider uppercase leading-none">Guest Shopper</span>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuth();
                      }}
                      className="text-[9.5px] text-luxury-burgundy hover:text-rose-pink font-btn tracking-widest uppercase mt-1 text-left focus:outline-none cursor-pointer"
                    >
                      SIGN IN / REGISTER
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Menu options list */}
            <ul className="text-left space-y-4 text-xs uppercase tracking-[0.2em] font-semibold font-sans divide-y divide-luxury-border/35">
              {luxuryMenuLinks.map((link, idx) => (
                <li key={idx} className={idx > 0 ? "pt-3.5" : ""}>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      link.action();
                    }}
                    className="hover:text-rose-pink text-text-primary transition-colors py-1 flex items-center justify-between w-full cursor-pointer"
                    id={`mobile-nav-link-${link.name.replace(/\s+/g, '-').toLowerCase()}`}
                  >
                    <span>{link.name}</span>
                    <ChevronRight size={12} className="text-text-secondary" />
                  </button>
                </li>
              ))}
            </ul>

            {/* Sidebar Accessories Category Tag Shortcuts */}
            <div className="mt-8 text-left pt-6 border-t border-luxury-border/40">
              <span className="text-[10px] text-text-secondary font-semibold block uppercase tracking-[0.25em] mb-4">CATEGORIES</span>
              <ul className="space-y-3.5 text-[11px] font-semibold text-text-secondary/80 font-sans">
                {luxuryCategories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onCategorySelect(cat.id);
                        onNavigateToSection("products-catalog");
                      }}
                      className="hover:text-luxury-burgundy transition-all text-left block cursor-pointer"
                      id={`mobile-cat-${cat.id}`}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* System Control Panel (የሲስተም መቆጣጠሪያ) */}
            <div className="mt-8 pt-6 border-t border-luxury-border/40 text-left">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="w-full bg-[#7A1234] hover:bg-[#D4AF37] text-white hover:text-[#7A1234] text-[10px] font-btn font-extrabold tracking-widest uppercase py-3 px-4 rounded-full shadow-md focus:outline-none transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer border border-[#7A1234] hover:border-[#D4AF37]"
                id="mobile-system-control-btn"
              >
                <Lock size={12} className="stroke-[2.5]" />
                <span>System Control (የሲስተም መቆጣጠሪያ)</span>
              </button>
            </div>

            {/* Bottom Contacts info */}
            <div className="mt-auto text-text-secondary/60 text-[10px] text-left pt-6 border-t border-luxury-border/30 uppercase tracking-wider font-semibold">
              <p className="text-text-secondary mb-1">Addis Ababa, Ethiopia</p>
              <p>Email: contact@hawletcollection.com</p>
              <p className="mt-2 text-[9px]">© 2026 Hawlet Collection couture.</p>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
