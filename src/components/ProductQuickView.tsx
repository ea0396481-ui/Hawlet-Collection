/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, Plus, Minus, Check, ShoppingBag, Info, Maximize2, Minimize2, ChevronLeft, ChevronRight, Sparkle } from 'lucide-react';
import { Product } from '../types';
import ImageWithFallback from './ImageWithFallback';

interface ProductQuickViewProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, size: string, color: string) => void;
}

export default function ProductQuickView({ product, onClose, onAddToCart }: ProductQuickViewProps) {
  const [selectedSize, setSelectedSize] = useState(() => product?.sizes?.[0] || "56");
  const [selectedColor, setSelectedColor] = useState(() => product?.colors?.[0] || "Black");
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'disclaimer'>('details');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  const [fitMode, setFitMode] = useState<'cover' | 'contain'>(() => {
    try {
      const stored = localStorage.getItem('product_quickview_fit_mode');
      if (stored === 'cover' || stored === 'contain') return stored;
    } catch (_) {}
    return 'contain'; // Default to "contain" so drapes aren't cropped!
  });

  const allImages = product?.imageUrls && product.imageUrls.length > 0
    ? product.imageUrls
    : (product ? [product.imageUrl] : []);

  const [activeImg, setActiveImg] = useState(() => product?.imageUrl || allImages[0] || "");
  const activeIndex = allImages.indexOf(activeImg);

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const prevIndex = (activeIndex - 1 + allImages.length) % allImages.length;
    setActiveImg(allImages[prevIndex]);
    setIsZoomed(false);
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const nextIndex = (activeIndex + 1) % allImages.length;
    setActiveImg(allImages[nextIndex]);
    setIsZoomed(false);
  };

  useEffect(() => {
    try {
      localStorage.setItem('product_quickview_fit_mode', fitMode);
    } catch (_) {}
  }, [fitMode]);

  // Keep active image and details updated when product changes
  useEffect(() => {
    if (product) {
      setActiveImg(product.imageUrl || (product.imageUrls && product.imageUrls[0]) || "");
      setSelectedSize(product.sizes?.[0] || "56");
      setSelectedColor(product.colors?.[0] || "Black");
      setQuantity(1);
      setIsLightboxOpen(false);
      setIsZoomed(false);
    }
  }, [product]);

  const incrementQty = () => setQuantity((prev) => prev + 1);
  const decrementQty = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  const handleAddSubmit = () => {
    if (!product) return;
    onAddToCart(product, quantity, selectedSize, selectedColor);
    setAddedMessage(true);
    setTimeout(() => {
      setAddedMessage(false);
      onClose();
    }, 1400);
  };

  // Keyboard listeners for lightbox navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isLightboxOpen) return;
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, activeIndex, allImages]);

  return (
    <>
      <AnimatePresence>
        {product && (
          <div key="quickview-overlay-root" className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            {/* Elegant blur background */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
              id="quickview-backdrop"
            />

            {/* Modal Sheet Container - Luxury Rounding */}
            <motion.div
              initial={{ scale: 0.94, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 20, opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="relative bg-luxury-bg w-full max-w-4xl rounded-[16px] shadow-elegant-lg overflow-hidden z-10 flex flex-col md:flex-row border border-luxury-border max-h-[95vh] text-left"
              id="quickview-modal"
            >
              {/* Close button top right */}
              <button
                onClick={onClose}
                className="absolute right-4 top-4 p-2.5 bg-white/95 hover:bg-luxury-burgundy hover:text-white text-luxury-burgundy rounded-full border border-luxury-border/60 transition-all z-20 focus:outline-none cursor-pointer"
                aria-label="Close details dialog"
                id="close-quickview-btn"
              >
                <X size={15} />
              </button>

              {/* Picture panel with Interactive Multi-Photo Gallery & Multi-Fit controls */}
              <div className="w-full md:w-1/2 aspect-[4/5] md:aspect-auto md:h-inherit relative bg-luxury-bg overflow-hidden group flex flex-col justify-between border-r border-luxury-border/30">
                <div 
                  className="absolute inset-0 z-0 flex items-center justify-center bg-luxury-bg cursor-zoom-in"
                  onClick={() => setIsLightboxOpen(true)}
                  title="Click to view full screen"
                >
                  <ImageWithFallback
                    src={activeImg || product.imageUrl}
                    alt={product.name}
                    className={`w-full h-full transition-all duration-300 ease-in-out ${
                      fitMode === 'contain' ? 'object-contain p-4' : 'object-cover'
                    }`}
                  />
                  {/* Hint badge on hover */}
                  <div className="absolute bottom-20 right-4 bg-luxury-burgundy/80 text-white text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-255 pointer-events-none select-none z-10 font-sans shadow-elegant">
                    🔍 View Full Canvas
                  </div>
                </div>

                {/* Float Overlay button to change Fit Mode or see full image */}
                <div className="absolute top-4 left-4 flex items-center gap-1.5 z-20">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFitMode(fitMode === 'contain' ? 'cover' : 'contain');
                    }}
                    className="px-2.5 py-1.5 bg-white/95 hover:bg-luxury-burgundy hover:text-white text-luxury-burgundy rounded-md shadow-sm border border-luxury-border focus:outline-none flex items-center gap-1 transition-all cursor-pointer select-none font-btn font-bold text-[9px] uppercase tracking-wider"
                    title={fitMode === 'contain' ? "Toggle to Crop (Cover) mode" : "Toggle to Full View (Contain) mode"}
                  >
                    {fitMode === 'contain' ? (
                      <>
                        <Minimize2 size={11} className="text-rose-pink shrink-0" />
                        <span>Zoom Crop</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 size={11} className="text-rose-pink shrink-0" />
                        <span>Fit Image</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsLightboxOpen(true);
                    }}
                    className="px-2.5 py-1.5 bg-luxury-burgundy hover:bg-soft-gold text-white hover:text-luxury-burgundy rounded-md shadow-sm border border-luxury-burgundy focus:outline-none flex items-center gap-1 transition-all cursor-pointer select-none font-btn font-bold text-[9px] uppercase tracking-wider"
                    title="Open Full Screen Image"
                  >
                    <Maximize2 size={11} className="shrink-0" />
                    <span>Fullscreen</span>
                  </button>
                </div>
                
                {product.isSale && (
                  <span className="absolute top-4 right-16 bg-rose-pink text-white font-btn text-[9px] font-bold tracking-widest uppercase px-3 py-1.5 z-10 rounded-md shadow-sm">
                    -{product.discountPercent}% Sale
                  </span>
                )}

                {/* Float Overlay displaying up to 4 selectable photo thumbnails */}
                {allImages.length > 1 && (
                  <div className="absolute bottom-16 inset-x-0 flex items-center justify-center gap-2 z-10 select-none">
                    {allImages.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImg(imgUrl)}
                        className={`w-11 h-14 rounded-lg border-2 overflow-hidden transition-all duration-200 bg-white shadow-sm flex-shrink-0 cursor-pointer ${
                          activeImg === imgUrl
                            ? 'border-soft-gold scale-110 shadow-elegant ring-2 ring-soft-gold/30'
                            : 'border-white/80 hover:border-soft-gold/40'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`View angle ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
                
                {/* Visual bottom banner watermark */}
                <div className="absolute bottom-4 left-4 right-4 bg-luxury-burgundy/90 backdrop-blur-xs p-3 text-white text-[10px] tracking-widest uppercase font-btn flex items-center justify-between rounded-lg z-10 shadow-elegant border border-soft-gold/20">
                  <span className="flex items-center gap-1.5 font-bold text-soft-gold">
                    <Sparkle size={10} className="text-soft-gold animate-pulse" />
                    Bespoke Craftsmanship
                  </span>
                  <span className="text-white/90">Premium Silhouette</span>
                </div>
              </div>

              {/* Details form block (Right half) */}
              <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col overflow-y-auto max-h-[60vh] md:max-h-[90vh] bg-white">
                
                {/* Material/Subheading tag */}
                <span className="text-[9px] text-rose-pink font-btn font-extrabold uppercase tracking-[0.25em] block mb-1">
                  {product.zoomMaterial || "100% Premium Modest Couture"}
                </span>

                {/* Product Title in elegant serif title */}
                <h2 className="text-2xl md:text-3xl font-editorial font-light text-text-primary tracking-wide uppercase leading-tight mb-2">
                  {product.name}
                </h2>

                {/* Ratings row */}
                <div className="flex items-center space-x-2 pb-3.5 border-b border-luxury-border/50 mb-4 select-none">
                  <div className="flex text-soft-gold">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={11}
                        fill={i < Math.floor(product.rating || 5) ? "currentColor" : "none"}
                        className="stroke-1 text-soft-gold fill-soft-gold"
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-text-primary">{(product.rating || 5.0).toFixed(1)}</span>
                  <span className="text-luxury-border">|</span>
                  <span className="text-[10px] text-text-secondary font-semibold uppercase tracking-wider">{product.reviewCount || 10} customer reviews</span>
                </div>

                {/* Price section */}
                <div className="flex items-baseline space-x-3 mb-4 select-none">
                  <span className="text-luxury-burgundy text-xl md:text-2xl font-btn font-bold tracking-wide">
                    Br {product.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  {product.isSale && (
                    <span className="text-text-secondary/60 text-sm line-through tracking-wider font-medium">
                      Br {product.originalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  )}
                </div>

                {/* Low Stock Alert Badge */}
                {product.quantity !== undefined && product.quantity < 5 && (
                  <div className="mb-4 inline-flex items-center space-x-2 bg-rose-50 border border-luxury-border text-luxury-burgundy px-3 py-1.5 rounded-lg animate-pulse select-none text-left" id="low-stock-badge">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-pink opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-pink"></span>
                    </span>
                    <span className="text-[10px] md:text-[11px] font-btn font-bold tracking-wider uppercase text-rose-pink">
                      Limited Edition: Only {product.quantity} pieces remaining!
                    </span>
                  </div>
                )}

                {/* Interactive Tab choices */}
                <div className="flex border-b border-luxury-border mb-4 text-[10px] uppercase font-btn font-bold tracking-wider select-none">
                  <button 
                    onClick={() => setActiveTab('details')}
                    className={`pb-2 pr-4 border-b-2 transition-all cursor-pointer ${activeTab === 'details' ? 'border-luxury-burgundy text-luxury-burgundy font-bold' : 'border-transparent text-text-secondary'}`}
                  >
                    Information
                  </button>
                  <button 
                    onClick={() => setActiveTab('disclaimer')}
                    className={`pb-2 px-4 border-b-2 transition-all cursor-pointer ${activeTab === 'disclaimer' ? 'border-luxury-burgundy text-luxury-burgundy font-bold' : 'border-transparent text-text-secondary'}`}
                  >
                    The Premium Note 🌾
                  </button>
                </div>

                <div className="flex-1">
                  {activeTab === 'details' ? (
                    <div className="animate-fadeIn">
                      {/* Short description text */}
                      <p className="text-text-secondary text-xs md:text-[13px] leading-relaxed mb-6 font-sans">
                        {product.description}
                      </p>

                      {/* Sizes picker - circular buttons */}
                      <div className="mb-5 select-none">
                        <div className="flex justify-between items-baseline mb-2">
                          <span className="text-[10px] font-btn font-bold text-text-primary tracking-wider uppercase">
                            Choose Size (Inches):
                          </span>
                          <span className="text-[9px] text-rose-pink font-btn font-extrabold uppercase tracking-widest">
                            In-Stock: {product.sizes.join(', ')}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {product.sizes.map((size) => (
                            <button
                              key={size}
                              onClick={() => setSelectedSize(size)}
                              className={`w-10 h-10 text-xs font-btn font-semibold tracking-wider transition-all duration-150 border rounded-full flex items-center justify-center focus:outline-none cursor-pointer ${
                                selectedSize === size
                                  ? 'bg-luxury-burgundy text-white border-luxury-burgundy scale-105 shadow-elegant font-bold'
                                  : 'bg-white hover:bg-luxury-bg text-text-primary border-luxury-border hover:border-luxury-burgundy'
                              }`}
                              id={`size-opt-${size}`}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Color picker */}
                      <div className="mb-6 select-none">
                        <span className="block text-[10px] font-btn font-bold text-text-primary tracking-wider uppercase mb-2">
                          Selected Shade:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {product.colors?.map((color) => (
                            <button
                              key={color}
                              onClick={() => setSelectedColor(color)}
                              className={`px-3 py-1.5 text-[10px] font-btn font-bold tracking-wider transition-all duration-150 border rounded-lg focus:outline-none cursor-pointer uppercase ${
                                selectedColor === color
                                  ? 'bg-luxury-burgundy text-white border-luxury-burgundy font-bold shadow-sm'
                                  : 'bg-white hover:bg-luxury-bg text-text-secondary border-luxury-border'
                              }`}
                              id={`color-opt-${color.replace(/\s+/g, '-').toLowerCase()}`}
                            >
                              {color}
                            </button>
                          )) || (
                            <span className="text-[10px] uppercase font-bold text-text-secondary">Standard Color</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 animate-fadeIn bg-luxury-bg border border-luxury-border rounded-xl p-4 text-[11px] leading-relaxed text-text-secondary select-text font-sans">
                      <div className="flex items-center space-x-1.5 mb-1">
                        <Info size={13} className="text-luxury-burgundy" />
                        <span className="font-btn font-bold text-luxury-burgundy uppercase tracking-wider text-[10px]">Hawlet Quality Certification</span>
                      </div>
                      <p className="text-text-secondary/80 leading-normal mb-2 text-[10.5px]">
                        Thank you for selecting Hawlet Collection. Every garment undergoes rigorous manual evaluation to meet standard couture specs:
                      </p>
                      
                      <div>
                        <span className="block font-bold uppercase tracking-wide text-text-primary mb-0.5">• Silhouette & Drape:</span>
                        <span className="text-text-secondary block pl-2">Premium linen-crepe blends provide unmatched fluidity. Drapes softly and fits beautifully across everyday settings.</span>
                      </div>

                      <div>
                        <span className="block font-bold uppercase tracking-wide text-text-primary mb-0.5">• Custom Dye Details:</span>
                        <span className="text-text-secondary block pl-2">Because we use high-end organic fibers, subtle weaving variations are signature qualities of fine luxury textiles, reflecting authentic hand-tailoring.</span>
                      </div>

                      <div>
                        <span className="block font-bold uppercase tracking-wide text-text-primary mb-0.5">• Continuous Unboxing Service:</span>
                        <span className="text-text-secondary block pl-2">To facilitate immediate bespoke exchanges, keep your order confirmation card secure and verify labels on delivery.</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quantity Selector + Add to Cart block */}
                <div className="pt-4 border-t border-luxury-border mt-auto">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    
                    {/* Quantity Buttons */}
                    <div className="flex items-center justify-between border border-luxury-border rounded-full bg-white select-none px-2 py-1.5 min-w-[120px] shadow-sm">
                      <button
                        onClick={decrementQty}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-text-secondary hover:text-luxury-burgundy hover:bg-luxury-bg transition-colors focus:outline-none cursor-pointer"
                        aria-label="Reduce abaya quantity"
                        id="qty-decrement-btn"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="px-2 font-bold font-btn text-text-primary text-xs">
                        {quantity}
                      </span>
                      <button
                        onClick={incrementQty}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-text-secondary hover:text-luxury-burgundy hover:bg-luxury-bg transition-colors focus:outline-none cursor-pointer"
                        aria-label="Increase abaya quantity"
                        id="qty-increment-btn"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    {/* Submit bag button - 52px high premium button */}
                    <button
                      onClick={handleAddSubmit}
                      disabled={addedMessage}
                      className={`flex-1 text-[11px] font-btn font-extrabold tracking-widest uppercase h-[52px] rounded-full shadow-elegant transition-all duration-300 flex items-center justify-center space-x-2 focus:outline-none cursor-pointer ${
                        addedMessage
                          ? 'bg-emerald-600 text-white'
                          : 'bg-luxury-burgundy hover:bg-soft-gold text-white hover:text-luxury-burgundy border border-luxury-burgundy hover:border-soft-gold'
                      }`}
                      id="add-to-cart-submit-btn"
                    >
                      {addedMessage ? (
                        <>
                          <Check size={14} className="animate-bounce" />
                          <span>ADDED TO BAG!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag size={14} />
                          <span>ADD TO SHOPPING BAG</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Buy it now button */}
                  <button
                    onClick={handleAddSubmit}
                    className="w-full text-center mt-3 h-[52px] bg-transparent hover:bg-luxury-burgundy text-luxury-burgundy hover:text-white border border-luxury-burgundy font-btn font-extrabold tracking-[0.2em] text-[11px] uppercase rounded-full transition-all duration-300 cursor-pointer shadow-sm focus:outline-none"
                  >
                    BUY IT NOW
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Premium Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {isLightboxOpen && product && (
          <div key="lightbox-overlay-root" className="fixed inset-0 z-[120] flex flex-col items-center justify-between bg-black/98 backdrop-blur-md select-none font-sans">
            <div className="absolute inset-0 z-0" onClick={() => setIsLightboxOpen(false)} />

            {/* Top Toolbar */}
            <div className="w-full max-w-7xl mx-auto flex items-center justify-between p-4 md:p-6 z-10 relative">
              <div className="flex flex-col text-left">
                <span className="text-[9px] font-btn font-bold text-soft-gold tracking-[0.25em] uppercase">HAWLET COLLECTION</span>
                <h4 className="text-white text-xs font-editorial tracking-wide uppercase line-clamp-1 mt-0.5">
                  {product.name}
                </h4>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsZoomed(!isZoomed);
                  }}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-soft-gold hover:text-luxury-burgundy text-white transition-all cursor-pointer border border-white/10 flex items-center justify-center"
                  title={isZoomed ? "Zoom out" : "Zoom in"}
                >
                  {isZoomed ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>

                <button
                  onClick={() => setIsLightboxOpen(false)}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-rose-pink text-white transition-all cursor-pointer border border-white/10 flex items-center justify-center"
                  title="Close"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Main Stage with Navigation Arrows */}
            <div className="flex-1 w-full flex items-center justify-between px-3 md:px-8 relative z-10">
              {allImages.length > 1 && (
                <button
                  onClick={(e) => handlePrev(e)}
                  className="p-3.5 rounded-full bg-black/40 hover:bg-luxury-burgundy text-white transition-all border border-white/10 cursor-pointer z-20 flex items-center justify-center"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={18} />
                </button>
              )}

              {/* Central Image Frame */}
              <div className="flex-1 h-full flex items-center justify-center p-2 overflow-auto relative">
                <motion.img
                  key={activeImg}
                  src={activeImg}
                  alt={product.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: isZoomed ? 1.4 : 1 }}
                  transition={{ type: "spring", damping: 30, stiffness: 300 }}
                  onClick={() => setIsZoomed(!isZoomed)}
                  className={`max-h-[70vh] md:max-h-[76vh] max-w-full rounded-lg shadow-2xl transition-all duration-300 ${
                    isZoomed ? 'cursor-zoom-out object-contain' : 'cursor-zoom-in object-contain'
                  }`}
                  referrerPolicy="no-referrer"
                />
              </div>

              {allImages.length > 1 && (
                <button
                  onClick={(e) => handleNext(e)}
                  className="p-3.5 rounded-full bg-black/40 hover:bg-luxury-burgundy text-white transition-all border border-white/10 cursor-pointer z-20 flex items-center justify-center"
                  aria-label="Next image"
                >
                  <ChevronRight size={18} />
                </button>
              )}
            </div>

            {/* Bottom Gallery Slider */}
            <div className="w-full max-w-7xl mx-auto flex flex-col items-center gap-3 p-4 md:p-6 z-10 relative">
              <span className="text-white/70 text-[10px] font-btn font-extrabold tracking-widest uppercase">
                {activeIndex + 1} / {allImages.length} • {product.zoomMaterial || "Modest Couture"}
              </span>

              {allImages.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1">
                  {allImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveImg(imgUrl);
                        setIsZoomed(false);
                      }}
                      className={`w-10 h-14 rounded-md overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                        activeImg === imgUrl
                          ? 'border-soft-gold scale-105 shadow-elegant'
                          : 'border-white/20 hover:border-white/50'
                      }`}
                    >
                      <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
