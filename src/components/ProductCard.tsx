/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Heart, Plus, Eye, Star, Share2, Check, X, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';
import ImageWithFallback from './ImageWithFallback';

interface ProductCardProps {
  key?: string | number;
  product: Product;
  onQuickView: (product: Product) => void;
  onAddToCartDirect: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
}

export default function ProductCard({
  product,
  onQuickView,
  onAddToCartDirect,
  onToggleWishlist,
  isWishlisted
}: ProductCardProps) {
  const { id, name, originalPrice, price, isSale, discountPercent, imageUrl, rating, reviewCount, sizes, isBestSeller, isNew } = product;
  const [copied, setCopied] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}${window.location.pathname}?product=${product.id}`;
    const shareText = `Check out this beautiful ${product.name} on FUSTAANN! / ይህንን ምርጥ ${product.name} በፉስታን ይመልከቱ!`;

    // Try native sharing if supported
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        console.log('Native share failed/cancelled, showing fallback modal:', err);
      }
    }

    setShowShareModal(true);
  };

  const copyLinkToClipboard = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const shareUrl = `${window.location.origin}${window.location.pathname}?product=${product.id}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <div
      className="group relative flex flex-col bg-transparent duration-300 select-none text-left"
      id={`product-card-${id}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Area with quick-action panels */}
      <div className="relative aspect-[3/4] bg-sand-100 overflow-hidden rounded-xs border border-stone-100 shadow-xs">
        {/* Elegant top-left badges stack */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1 items-start" id={`badges-container-${id}`}>
          {isSale && discountPercent && (
            <span className="bg-[#ff4970] text-white font-sans text-[8px] font-black tracking-widest px-2 py-0.5 shadow-sm uppercase">
              -{discountPercent}%
            </span>
          )}
          {isBestSeller && (
            <span className="bg-stone-950 text-amber-300 font-sans text-[8px] font-black tracking-widest px-2 py-0.5 shadow-sm uppercase flex items-center gap-1 border border-amber-300/30">
              <Star size={7} fill="currentColor" stroke="none" />
              Best Seller
            </span>
          )}
          {isNew && (
            <span className="bg-white text-stone-900 font-sans text-[8px] font-black tracking-widest px-2 py-0.5 shadow-sm uppercase border border-stone-150">
              New
            </span>
          )}
        </div>

        {/* Quick wishlist action with heart button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          className={`absolute top-3 right-3 p-1.5 rounded-full z-10 transition-all duration-300 focus:outline-none ${
            isWishlisted
              ? 'bg-rose-500 text-white scale-105 shadow-md'
              : 'bg-white/90 hover:bg-white text-stone-600 shadow-xs border border-stone-100'
          }`}
          aria-label={isWishlisted ? "Remove item from wishlist" : "Add item to wishlist"}
          id={`wishlist-toggle-${id}`}
        >
          <Heart size={13} fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        {/* Quick share action with share/copy button */}
        <button
          onClick={handleShare}
          className={`absolute top-[46px] right-3 p-1.5 rounded-full z-10 transition-all duration-300 focus:outline-none group/share border ${
            showShareModal
              ? 'bg-[#ff4970] border-[#ff4970] text-white scale-105 shadow-md'
              : 'bg-white/90 hover:bg-white text-stone-600 border-stone-100 shadow-xs hover:text-stone-950'
          }`}
          aria-label="Share product"
          title="Share product / ምርት ያጋሩ"
          id={`share-toggle-${id}`}
        >
          {copied ? (
            <Check size={13} className="animate-mid-pop" />
          ) : (
            <Share2 size={13} className="transition-transform duration-200 group-hover/share:scale-110" />
          )}

          {/* Micro-Tooltip indicator */}
          <span className={`absolute right-8 top-1/2 -translate-y-1/2 px-2 py-1 bg-stone-900 text-white text-[9px] font-bold uppercase tracking-widest rounded-xs transition-all duration-200 pointer-events-none whitespace-nowrap shadow-md ${
            copied ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-1'
          }`}>
            Copied / ተገልብጧል!
          </span>
        </button>

        <div 
          className="w-full h-full overflow-hidden cursor-pointer"
          onClick={() => onQuickView(product)}
        >
          <ImageWithFallback
            src={(isHovered && product.imageUrls && product.imageUrls.length > 1) ? product.imageUrls[1] : imageUrl}
            alt={name}
            className="w-full h-full object-cover transition-all duration-1000 ease-out group-hover:scale-105"
          />
        </div>

        {/* Floating Add Plus circular button in bottom-right corner of the image - visible on all screens */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product);
          }}
          className="absolute bottom-3 right-3 w-9 h-9 md:w-11 md:h-11 rounded-full bg-stone-900 hover:bg-[#a61c3c] text-white flex items-center justify-center shadow-lg transition-all duration-300 z-10 focus:outline-none hover:scale-110 cursor-pointer"
          title="Quick Look & Add / ፈጣን ትዕዛዝ"
          aria-label={`Quick look ${name}`}
          id={`fast-cart-add-${id}`}
        >
          <Plus size={18} strokeWidth={2.5} />
        </button>

        {/* Sleek slide-up control bar on hover (desktop only) */}
        <div className="absolute inset-x-0 bottom-0 bg-stone-950/90 backdrop-blur-xs translate-y-full group-hover:translate-y-0 transition-transform duration-300 hidden md:flex items-center justify-around py-2.5 z-20" id={`hover-actions-${id}`}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="flex-1 text-center text-[9px] text-white font-black tracking-widest uppercase hover:text-[#ff4970] transition-colors focus:outline-none cursor-pointer flex items-center justify-center space-x-1"
            id={`quick-view-btn-${id}`}
          >
            <Eye size={12} />
            <span>Quick View</span>
          </button>
          
          <div className="w-[1px] h-3 bg-stone-700" />
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToCartDirect(product);
            }}
            className="flex-1 text-center text-[9px] text-[#ff4970] font-black tracking-widest uppercase hover:text-white transition-colors focus:outline-none cursor-pointer flex items-center justify-center space-x-1"
            id={`quick-buy-btn-${id}`}
          >
            <Plus size={12} strokeWidth={2.5} />
            <span>Quick Buy</span>
          </button>
        </div>
      </div>

      {/* Product Information and details EXACTLY structured like the fustaann video */}
      <div 
        className="flex-1 flex flex-col pt-3 pb-1 font-sans cursor-pointer group-hover:opacity-90 transition-opacity"
        onClick={() => onQuickView(product)}
        id={`product-info-${id}`}
      >
        {/* Line 1: Pricing details */}
        <div className="flex items-center space-x-2">
          <span className="text-stone-900 text-xs md:text-sm font-bold tracking-wider">
            Br {price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          {isSale && (
            <span className="text-stone-400 text-[10px] md:text-xs line-through tracking-wider">
              Br {originalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          )}
        </div>

        {/* Line 2: Product Title in Capital Letter styling */}
        <h3 className="text-stone-900 text-[11px] md:text-[12px] font-medium uppercase tracking-[0.06em] font-sans hover:text-[#ff4970] line-clamp-2 mt-1 pr-1 leading-snug min-h-[32px]">
          {name}
        </h3>

        {/* Line 3: Sizes List available in size cards */}
        <div className="flex items-center justify-between text-[9px] md:text-[10px] mt-1 text-stone-500">
          <span className="font-medium tracking-wide uppercase">
            Available in {sizes.join(' ')}
          </span>
          
          {/* Rating stars inside info */}
          <div className="flex items-center space-x-0.5 opacity-90">
            <Star size={9} fill="currentColor" className="text-amber-500 fill-amber-500 py-0" />
            <span className="text-[8px] font-bold text-stone-500">{(rating).toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Modern, bilingual Multi-Platform Sharing Dialog overlay */}
      <AnimatePresence>
        {showShareModal && (
          <div 
            className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-stone-950/40 backdrop-blur-xs cursor-default"
            onClick={(e) => {
              e.stopPropagation();
              setShowShareModal(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-white rounded-lg p-5 max-w-sm w-full shadow-2xl border border-stone-150 relative text-center select-none"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4 border-b border-stone-100 pb-2">
                <h4 className="text-stone-900 text-[10px] font-black tracking-widest uppercase">
                  Share Product / ምርት ያጋሩ
                </h4>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 transition-colors cursor-pointer"
                  aria-label="Close share dialog"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Product Thumbnail Info */}
              <div className="flex items-center gap-3 bg-stone-50 p-2.5 rounded-sm border border-stone-100 mb-5">
                <img 
                  src={imageUrl} 
                  alt={name} 
                  className="w-12 h-16 object-cover rounded-xs border border-stone-200" 
                />
                <div className="text-left font-sans">
                  <span className="text-[9px] font-bold text-[#ff4970] tracking-wider uppercase">FUSTAANN</span>
                  <h5 className="text-stone-900 text-xs font-medium uppercase tracking-wide line-clamp-1 mt-0.5">{name}</h5>
                  <p className="text-stone-600 text-[11px] font-bold mt-0.5">Br {price.toLocaleString('en-US')}</p>
                </div>
              </div>

              {/* Sharing Platforms Grid */}
              <p className="text-[10px] font-black tracking-wider text-stone-500 uppercase mb-3 text-left">
                Share with / በነዚህ ያጋሩ:
              </p>
              <div className="grid grid-cols-4 gap-2 mb-5">
                {/* Telegram */}
                <a
                  href={`https://telegram.me/share/url?url=${encodeURIComponent(`${window.location.origin}${window.location.pathname}?product=${product.id}`)}&text=${encodeURIComponent(`Check out this beautiful ${product.name} on FUSTAANN! / ይህንን ምርጥ ${product.name} በፉስታን ይመልከቱ!`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 p-2 rounded-md hover:bg-stone-50 border border-stone-100 transition-all hover:border-stone-200 group/item"
                  onClick={() => setShowShareModal(false)}
                >
                  <div className="w-10 h-10 rounded-full bg-[#0088cc]/10 flex items-center justify-center text-[#0088cc] group-hover/item:scale-105 transition-transform">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9.78 18.65l.28-3.95 7.18-6.49c.31-.28-.07-.43-.48-.16L7.66 13.7 3.84 12.5c-.83-.26-.84-.83.17-1.23l14.91-5.75c.69-.25 1.3.17 1.07 1.18l-2.54 11.96c-.19.95-.75 1.18-1.54.74l-3.87-2.85-1.87 1.8c-.21.21-.38.38-.78.38z" />
                    </svg>
                  </div>
                  <span className="text-[9px] font-bold text-stone-700 tracking-wide">Telegram</span>
                </a>

                {/* WhatsApp */}
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out this beautiful ${product.name} on FUSTAANN! / ይህንን ምርጥ ${product.name} በፉስታን ይመልከቱ! ` + `${window.location.origin}${window.location.pathname}?product=${product.id}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 p-2 rounded-md hover:bg-stone-50 border border-stone-100 transition-all hover:border-stone-200 group/item"
                  onClick={() => setShowShareModal(false)}
                >
                  <div className="w-10 h-10 rounded-full bg-[#25D366]/10 flex items-center justify-center text-[#25D366] group-hover/item:scale-105 transition-transform">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.734-1.455L0 24zm6.59-4.846c1.66.986 3.288 1.506 4.96 1.507 5.428 0 9.845-4.414 9.848-9.842.002-2.63-1.02-5.101-2.881-6.963-1.861-1.862-4.331-2.884-6.962-2.885-5.437 0-9.852 4.414-9.855 9.843-.001 2.02.525 3.992 1.522 5.723l-.991 3.616 3.7-.971zm10.735-7.234c-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.15-.174.2-.298.3-.496.099-.198.05-.371-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.568-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347z"/>
                    </svg>
                  </div>
                  <span className="text-[9px] font-bold text-stone-700 tracking-wide">WhatsApp</span>
                </a>

                {/* Facebook */}
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${window.location.origin}${window.location.pathname}?product=${product.id}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 p-2 rounded-md hover:bg-stone-50 border border-stone-100 transition-all hover:border-stone-200 group/item"
                  onClick={() => setShowShareModal(false)}
                >
                  <div className="w-10 h-10 rounded-full bg-[#1877F2]/10 flex items-center justify-center text-[#1877F2] group-hover/item:scale-105 transition-transform">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </div>
                  <span className="text-[9px] font-bold text-stone-700 tracking-wide">Facebook</span>
                </a>

                {/* Twitter/X */}
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(`${window.location.origin}${window.location.pathname}?product=${product.id}`)}&text=${encodeURIComponent(`Check out this beautiful ${product.name} on FUSTAANN! / ይህንን ምርጥ ${product.name} በፉስታን ይመልከቱ!`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 p-2 rounded-md hover:bg-stone-50 border border-stone-100 transition-all hover:border-stone-200 group/item"
                  onClick={() => setShowShareModal(false)}
                >
                  <div className="w-10 h-10 rounded-full bg-stone-900/10 flex items-center justify-center text-stone-900 group-hover/item:scale-105 transition-transform">
                    <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </div>
                  <span className="text-[9px] font-bold text-stone-700 tracking-wide">Twitter / X</span>
                </a>
              </div>

              {/* Copy Link Row */}
              <p className="text-[10px] font-black tracking-wider text-stone-500 uppercase mb-2 text-left">
                Or Copy Link / ሊንኩን ይቅዱ:
              </p>
              <div className="flex gap-1.5 items-center bg-stone-50 border border-stone-200 rounded-sm p-1.5">
                <span className="flex-1 text-[10px] text-stone-500 truncate text-left px-1 select-all font-mono">
                  {`${window.location.origin}${window.location.pathname}?product=${product.id}`}
                </span>
                <button
                  onClick={(e) => copyLinkToClipboard(e)}
                  className={`py-1.5 px-3 rounded-xs text-[9px] font-black tracking-widest uppercase transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                    copied 
                      ? 'bg-emerald-500 text-white' 
                      : 'bg-stone-900 hover:bg-[#ff4970] text-white'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check size={10} />
                      <span>Copied / ተገልብጧል</span>
                    </>
                  ) : (
                    <>
                      <Copy size={10} />
                      <span>Copy / ቅዳ</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
