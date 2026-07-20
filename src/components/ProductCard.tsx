/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Heart, Plus, Eye, Star, Share2, Check, X, Copy, Sparkle } from 'lucide-react';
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

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}${window.location.pathname}?product=${product.id}`;
    
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Explore this stunning piece - ${product.name} at Hawlet Collection.`,
        url: shareUrl,
      }).catch(() => {
        setShowShareModal(true);
      });
    } else {
      setShowShareModal(true);
    }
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
      className="group relative flex flex-col bg-white rounded-[16px] border border-luxury-border/50 shadow-elegant overflow-hidden transition-all duration-500 hover:shadow-elegant-lg hover:border-soft-gold select-none text-left"
      id={`product-card-${id}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Area with quick-action panels */}
      <div className="relative aspect-[3/4] bg-luxury-bg overflow-hidden">
        
        {/* Luxury top-left badges stack */}
        <div className="absolute top-3.5 left-3.5 z-10 flex flex-col gap-1.5 items-start" id={`badges-container-${id}`}>
          {isSale && discountPercent && (
            <span className="bg-rose-pink text-white font-btn text-[9px] font-bold tracking-widest px-2.5 py-1 rounded-md shadow-sm uppercase">
              -{discountPercent}% OFF
            </span>
          )}
          {isBestSeller && (
            <span className="bg-luxury-burgundy text-soft-gold font-btn text-[8px] font-bold tracking-wider px-2.5 py-1 rounded-md shadow-sm uppercase flex items-center gap-1 border border-soft-gold/30">
              <Star size={7} fill="currentColor" stroke="none" className="text-soft-gold" />
              Bestseller
            </span>
          )}
          {isNew && (
            <span className="bg-white text-luxury-burgundy font-btn text-[8px] font-bold tracking-widest px-2.5 py-1 rounded-md shadow-sm uppercase border border-luxury-border">
              New In
            </span>
          )}
        </div>

        {/* Quick wishlist action with heart button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          className={`absolute top-3.5 right-3.5 w-8 h-8 rounded-full z-10 flex items-center justify-center transition-all duration-300 focus:outline-none cursor-pointer ${
            isWishlisted
              ? 'bg-rose-pink text-white scale-105 shadow-elegant'
              : 'bg-white/90 hover:bg-white text-luxury-burgundy shadow-sm border border-luxury-border/60'
          }`}
          aria-label={isWishlisted ? "Remove item from wishlist" : "Add item to wishlist"}
          id={`wishlist-toggle-${id}`}
        >
          <Heart size={14} fill={isWishlisted ? "currentColor" : "none"} className="stroke-[2px]" />
        </button>

        {/* Quick share action */}
        <button
          onClick={handleShare}
          className={`absolute top-[52px] right-3.5 w-8 h-8 rounded-full z-10 flex items-center justify-center transition-all duration-300 focus:outline-none border border-luxury-border/60 cursor-pointer ${
            showShareModal
              ? 'bg-luxury-burgundy text-white scale-105 shadow-elegant'
              : 'bg-white/90 hover:bg-white text-text-secondary shadow-sm hover:text-luxury-burgundy'
          }`}
          aria-label="Share product"
          title="Share product"
          id={`share-toggle-${id}`}
        >
          <Share2 size={13} className="stroke-[2px]" />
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

        {/* Floating Add Plus circular button in bottom-right corner of the image */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product);
          }}
          className="absolute bottom-3.5 right-3.5 w-11 h-11 rounded-full bg-luxury-burgundy hover:bg-soft-gold text-white hover:text-luxury-burgundy flex items-center justify-center shadow-elegant transition-all duration-300 z-10 focus:outline-none hover:scale-110 cursor-pointer border border-luxury-burgundy hover:border-soft-gold"
          title="Quick Look & Order"
          aria-label={`Quick look ${name}`}
          id={`fast-cart-add-${id}`}
        >
          <Plus size={20} strokeWidth={2.5} />
        </button>

        {/* Sleek slide-up control bar on hover (desktop only) */}
        <div className="absolute inset-x-0 bottom-0 bg-luxury-burgundy/95 backdrop-blur-xs translate-y-full group-hover:translate-y-0 transition-transform duration-300 hidden md:flex items-center justify-around py-3 z-20" id={`hover-actions-${id}`}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="flex-1 text-center text-[10px] text-white/90 font-btn tracking-widest uppercase hover:text-soft-gold transition-colors focus:outline-none cursor-pointer flex items-center justify-center space-x-1.5"
            id={`quick-view-btn-${id}`}
          >
            <Eye size={12} />
            <span>Quick View</span>
          </button>
          
          <div className="w-[1.5px] h-3.5 bg-white/20" />
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToCartDirect(product);
            }}
            className="flex-1 text-center text-[10px] text-soft-gold font-btn tracking-widest uppercase hover:text-white transition-colors focus:outline-none cursor-pointer flex items-center justify-center space-x-1.5"
            id={`quick-buy-btn-${id}`}
          >
            <Plus size={12} strokeWidth={2.5} />
            <span>Add To Bag</span>
          </button>
        </div>
      </div>

      {/* Product Information Details with elegant luxury layouts */}
      <div 
        className="flex-1 flex flex-col p-4 font-sans cursor-pointer group-hover:opacity-90 transition-opacity bg-white"
        onClick={() => onQuickView(product)}
        id={`product-info-${id}`}
      >
        {/* Line 1: Pricing details inside luxury typeface */}
        <div className="flex items-center space-x-2">
          <span className="text-luxury-burgundy text-sm md:text-base font-btn font-bold tracking-wide">
            Br {price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          {isSale && (
            <span className="text-text-secondary/60 text-xs line-through tracking-wider">
              Br {originalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          )}
        </div>

        {/* Line 2: Product Title in Capital Letter styling with Playfair Display */}
        <h3 className="text-text-primary text-xs md:text-sm font-editorial font-medium uppercase tracking-wide hover:text-luxury-burgundy line-clamp-2 mt-1.5 pr-1 leading-snug min-h-[36px]">
          {name}
        </h3>

        {/* Sizing & Material details */}
        {product.zoomMaterial && (
          <p className="text-[10px] text-text-secondary/70 tracking-widest uppercase font-semibold mt-1">
            Premium {product.zoomMaterial}
          </p>
        )}

        {/* Line 3: Sizes List available in size cards */}
        <div className="flex items-center justify-between text-[10px] mt-2.5 pt-2 border-t border-luxury-border/30 text-text-secondary font-medium">
          <span className="font-semibold tracking-wider uppercase font-btn text-[9px]">
            Size: {sizes.join(' ')}
          </span>
          
          {/* Rating stars inside info */}
          <div className="flex items-center space-x-1 opacity-90">
            <Star size={10} fill="currentColor" className="text-soft-gold fill-soft-gold" />
            <span className="text-[9px] font-bold text-text-primary">{(rating || 5.0).toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Modern, bilingual Multi-Platform Sharing Dialog overlay */}
      <AnimatePresence>
        {showShareModal && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs cursor-default"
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
              className="bg-white rounded-xl p-6 max-w-sm w-full shadow-elegant-lg border border-luxury-border relative text-center select-none"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4 border-b border-luxury-border/40 pb-2.5">
                <h4 className="text-luxury-burgundy text-xs font-btn tracking-widest uppercase">
                  Share Product / ምርት ያጋሩ
                </h4>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="p-1.5 rounded-full hover:bg-luxury-bg text-text-secondary hover:text-luxury-burgundy transition-colors cursor-pointer"
                  aria-label="Close share dialog"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Product Thumbnail Info */}
              <div className="flex items-center gap-3 bg-luxury-bg p-3 rounded-lg border border-luxury-border/40 mb-5">
                <img 
                  src={imageUrl} 
                  alt={name} 
                  className="w-12 h-16 object-cover rounded-md border border-luxury-border" 
                />
                <div className="text-left font-sans">
                  <span className="text-[9px] font-bold text-rose-pink tracking-widest uppercase font-btn">HAWLET COLLECTION</span>
                  <h5 className="text-text-primary text-xs font-semibold uppercase tracking-wide line-clamp-1 mt-0.5">{name}</h5>
                  <p className="text-luxury-burgundy text-[11px] font-bold mt-0.5">Br {price.toLocaleString('en-US')}</p>
                </div>
              </div>

              {/* Sharing Platforms Grid */}
              <p className="text-[10px] font-btn tracking-widest text-text-secondary uppercase mb-3.5 text-left">
                Share with / በነዚህ ያጋሩ:
              </p>
              <div className="grid grid-cols-4 gap-2 mb-5">
                {/* Telegram */}
                <a
                  href={`https://telegram.me/share/url?url=${encodeURIComponent(`${window.location.origin}${window.location.pathname}?product=${product.id}`)}&text=${encodeURIComponent(`Check out this beautiful ${product.name} on Hawlet Collection! / ይህንን ምርጥ ${product.name} በሀውለት ኮሌክሽን ይመልከቱ!`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-luxury-bg border border-luxury-border/30 transition-all hover:border-soft-gold group/item"
                  onClick={() => setShowShareModal(false)}
                >
                  <div className="w-10 h-10 rounded-full bg-[#0088cc]/10 flex items-center justify-center text-[#0088cc] group-hover/item:scale-105 transition-transform">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9.78 18.65l.28-3.95 7.18-6.49c.31-.28-.07-.43-.48-.16L7.66 13.7 3.84 12.5c-.83-.26-.84-.83.17-1.23l14.91-5.75c.69-.25 1.3.17 1.07 1.18l-2.54 11.96c-.19.95-.75 1.18-1.54.74l-3.87-2.85-1.87 1.8c-.21.21-.38.38-.78.38z" />
                    </svg>
                  </div>
                  <span className="text-[9px] font-semibold text-text-secondary tracking-wide">Telegram</span>
                </a>

                {/* WhatsApp */}
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out this beautiful ${product.name} on Hawlet Collection! / ይህንን ምርጥ ${product.name} በሀውለት ኮሌክሽን ይመልከቱ! ` + `${window.location.origin}${window.location.pathname}?product=${product.id}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-luxury-bg border border-luxury-border/30 transition-all hover:border-soft-gold group/item"
                  onClick={() => setShowShareModal(false)}
                >
                  <div className="w-10 h-10 rounded-full bg-[#25D366]/10 flex items-center justify-center text-[#25D366] group-hover/item:scale-105 transition-transform">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.734-1.455L0 24zm6.59-4.846c1.66.986 3.288 1.506 4.96 1.507 5.428 0 9.845-4.414 9.848-9.842.002-2.63-1.02-5.101-2.881-6.963-1.861-1.862-4.331-2.884-6.962-2.885-5.437 0-9.852 4.414-9.855 9.843-.001 2.02.525 3.992 1.522 5.723l-.991 3.616 3.7-.971zm10.735-7.234c-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.15-.174.2-.298.3-.496.099-.198.05-.371-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.568-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347z"/>
                     </svg>
                   </div>
                   <span className="text-[9px] font-semibold text-text-secondary tracking-wide">WhatsApp</span>
                 </a>

                {/* Facebook */}
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${window.location.origin}${window.location.pathname}?product=${product.id}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-luxury-bg border border-luxury-border/30 transition-all hover:border-soft-gold group/item"
                  onClick={() => setShowShareModal(false)}
                >
                  <div className="w-10 h-10 rounded-full bg-[#1877F2]/10 flex items-center justify-center text-[#1877F2] group-hover/item:scale-105 transition-transform">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </div>
                  <span className="text-[9px] font-semibold text-text-secondary tracking-wide">Facebook</span>
                </a>

                {/* Twitter/X */}
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(`${window.location.origin}${window.location.pathname}?product=${product.id}`)}&text=${encodeURIComponent(`Check out this beautiful ${product.name} on Hawlet Collection! / ይህንን ምርጥ ${product.name} በሀውለት ኮሌክሽን ይመልከቱ!`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-luxury-bg border border-luxury-border/30 transition-all hover:border-soft-gold group/item"
                  onClick={() => setShowShareModal(false)}
                >
                  <div className="w-10 h-10 rounded-full bg-stone-900/10 flex items-center justify-center text-text-primary group-hover/item:scale-105 transition-transform">
                    <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </div>
                  <span className="text-[9px] font-semibold text-text-secondary tracking-wide">Twitter/X</span>
                </a>
              </div>

              {/* Copy Link Row */}
              <p className="text-[10px] font-btn tracking-widest text-text-secondary uppercase mb-2 text-left">
                Or Copy Link / ሊንኩን ይቅዱ:
              </p>
              <div className="flex gap-2 items-center bg-luxury-bg border border-luxury-border rounded-lg p-2">
                <span className="flex-1 text-[10px] text-text-secondary truncate text-left px-1 select-all font-mono">
                  {`${window.location.origin}${window.location.pathname}?product=${product.id}`}
                </span>
                <button
                  onClick={(e) => copyLinkToClipboard(e)}
                  className={`py-1.5 px-3.5 rounded-full text-[9px] font-btn tracking-widest uppercase transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                    copied 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-luxury-burgundy hover:bg-soft-gold text-white hover:text-luxury-burgundy'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check size={10} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={10} />
                      <span>Copy</span>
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
