/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, Plus, Minus, Check, ShoppingBag, Landmark, Info, HelpCircle, Maximize2, Minimize2, ChevronLeft, ChevronRight } from 'lucide-react';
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
    return 'contain'; // Default to "contain" (Fit) so clothes aren't cropped!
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

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        {/* Soft elegant sandstone backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-stone-900/20"
          id="quickview-backdrop"
        />

        {/* Modal Sheet container */}
        <motion.div
          initial={{ scale: 0.94, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.94, y: 20, opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 280 }}
          className="relative bg-sand-50 w-full max-w-4xl rounded-xs shadow-2xl overflow-hidden z-10 flex flex-col md:flex-row border border-stone-200/50 max-h-[95vh] text-left"
          id="quickview-modal"
        >
          {/* Close button top right */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 bg-white/95 hover:bg-stone-900 hover:text-white text-stone-700 rounded-full border border-stone-200/60 transition-all z-20 focus:outline-none cursor-pointer"
            aria-label="Close details dialog"
            id="close-quickview-btn"
          >
            <X size={15} />
          </button>

          {/* Picture panel with Interactive Multi-Photo Gallery (Up to 4) & Multi-Fit controls */}
          <div className="w-full md:w-1/2 aspect-[4/5] md:aspect-auto md:h-inherit relative bg-stone-100 overflow-hidden group flex flex-col justify-between">
            <div 
              className="absolute inset-0 z-0 flex items-center justify-center bg-stone-50 cursor-zoom-in"
              onClick={() => setIsLightboxOpen(true)}
              title="Click to view full screen / በሙሉ ስክሪን ለማየት ይጫኑ"
            >
              <ImageWithFallback
                src={activeImg || product.imageUrl}
                alt={product.name}
                className={`w-full h-full transition-all duration-300 ease-in-out ${
                  fitMode === 'contain' ? 'object-contain p-2' : 'object-cover'
                }`}
              />
              {/* Hint badge on hover */}
              <div className="absolute bottom-20 right-4 bg-stone-900/80 text-white text-[8px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none select-none z-10 font-sans shadow-md">
                🔍 click for full view / በሙሉ ስክሪን ለማየት ይጫኑ
              </div>
            </div>

            {/* Float Overlay button to change Fit Mode or see full image */}
            <div className="absolute top-4 right-16 flex items-center gap-1.5 z-20">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFitMode(fitMode === 'contain' ? 'cover' : 'contain');
                }}
                className="px-2 py-1.5 bg-white/95 hover:bg-stone-900 hover:text-white text-stone-800 rounded-md shadow-xs border border-stone-200/50 focus:outline-none flex items-center gap-1 transition-all cursor-pointer select-none font-bold"
                title={fitMode === 'contain' ? "Toggle to Crop (Cover) mode" : "Toggle to Full View (Contain) mode"}
              >
                {fitMode === 'contain' ? (
                  <>
                    <Minimize2 size={11} className="text-[#ff4970] shrink-0" />
                    <span className="text-[8.5px] font-black uppercase tracking-wider">ሙሉ ፎቶ</span>
                  </>
                ) : (
                  <>
                    <Maximize2 size={11} className="text-[#ff4970] shrink-0" />
                    <span className="text-[8.5px] font-black uppercase tracking-wider">የተቆረጠ</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLightboxOpen(true);
                }}
                className="px-2 py-1.5 bg-[#ff4970] hover:bg-stone-900 hover:text-white text-white rounded-md shadow-xs border border-[#ff4970] focus:outline-none flex items-center gap-1 transition-all cursor-pointer select-none font-bold"
                title="Open Full Screen Image / ፎቶውን በሙሉ ስክሪን ይመልከቱ"
              >
                <Maximize2 size={11} className="text-white shrink-0" />
                <span className="text-[8.5px] font-black uppercase tracking-wider">ሙሉ ስክሪን (Full View)</span>
              </button>
            </div>
            
            {product.isSale && (
              <span className="absolute top-4 left-4 bg-[#ff4970] text-white font-sans text-[8px] font-black tracking-widest uppercase px-3 py-1.5 z-10 rounded-xs shadow-sm">
                -{product.discountPercent}% OFF SALE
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
                    className={`w-11 h-11 rounded border-2 overflow-hidden transition-all duration-200 bg-white drop-shadow-sm flex-shrink-0 cursor-pointer ${
                      activeImg === imgUrl
                        ? 'border-[#ff4970] scale-110 shadow-md ring-2 ring-[#ff4970]/30'
                        : 'border-white/80 hover:border-[#ffccd5]'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`View angle ${idx + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="%23ff4970" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
            
            {/* Visual bottom banner watermark */}
            <div className="absolute bottom-4 left-4 right-4 bg-stone-900/40 backdrop-blur-xs p-3 text-white text-[10px] tracking-wider uppercase font-black flex items-center justify-between rounded-xs z-10">
              <span>🌾 The Earthbound Essence Collection</span>
              <span className="text-[#ff4970]">100% pure linen</span>
            </div>
          </div>

          {/* Details form block (Right half) */}
          <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col overflow-y-auto max-h-[60vh] md:max-h-[90vh] font-sans">
            
            {/* Material/Subheading tag */}
            <span className="text-[9px] text-stone-400 font-bold uppercase tracking-[0.25em] block mb-1">
              {product.zoomMaterial || "100% Premium Pure Linen-blend Crepe"}
            </span>

            {/* Product Title in elegant serif cursive title */}
            <h2 className="text-xl md:text-2xl.5 font-editorial italic font-light text-stone-900 tracking-wide uppercase leading-tight mb-2">
              {product.name}
            </h2>

            {/* Ratings row */}
            <div className="flex items-center space-x-2 pb-3.5 border-b border-stone-150 mb-4 select-none">
              <div className="flex text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={11}
                    fill={i < Math.floor(product.rating) ? "currentColor" : "none"}
                    className="stroke-1 text-amber-500 fill-amber-500"
                  />
                ))}
              </div>
              <span className="text-[10px] font-bold text-stone-700">{(product.rating).toFixed(1)}</span>
              <span className="text-stone-300">|</span>
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">{product.reviewCount} customer reviews</span>
            </div>

            {/* Price section - fustaann style layout */}
            <div className="flex items-baseline space-x-3 mb-4 select-none">
              <span className="text-stone-900 text-lg md:text-xl font-bold tracking-wider">
                Br {product.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              {product.isSale && (
                <span className="text-stone-400 text-xs line-through tracking-wider">
                  Br {product.originalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              )}
            </div>

            {/* Low Stock Alert Badge */}
            {product.quantity !== undefined && product.quantity < 5 && (
              <div className="mb-4 inline-flex items-center space-x-2 bg-red-50 border border-red-200 text-[#c9184a] px-3 py-1.5 rounded-xs animate-pulse select-none text-left" id="low-stock-badge">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff4d6d]"></span>
                </span>
                <span className="text-[10px] md:text-[11px] font-extrabold tracking-wider uppercase">
                  🚨 Low Stock: Only {product.quantity} pieces remaining!
                </span>
              </div>
            )}

            {/* Interactive Tab choices */}
            <div className="flex border-b border-stone-200 mb-4 text-[10px] uppercase font-bold tracking-wider select-none">
              <button 
                onClick={() => setActiveTab('details')}
                className={`pb-2 pr-4 border-b-2 transition-all cursor-pointer ${activeTab === 'details' ? 'border-stone-900 text-stone-950 font-black' : 'border-transparent text-stone-400'}`}
              >
                Information
              </button>
              <button 
                onClick={() => setActiveTab('disclaimer')}
                className={`pb-2 px-4 border-b-2 transition-all cursor-pointer ${activeTab === 'disclaimer' ? 'border-stone-900 text-stone-950 font-black' : 'border-transparent text-stone-400'}`}
              >
                The Earthbound Note 🌾
              </button>
            </div>

            <div className="flex-1">
              {activeTab === 'details' ? (
                <div className="animate-fadeIn">
                  {/* Short description text */}
                  <p className="text-stone-600 text-xs md:text-[13px] leading-relaxed mb-6">
                    {product.description}
                  </p>

                  {/* Sizes picker (Length selections in metric/imperial) - circular buttons */}
                  <div className="mb-5 select-none">
                    <div className="flex justify-between items-baseline mb-2">
                      <span className="text-[10px] font-extrabold text-stone-900 tracking-wider uppercase">
                        Choose Size (Inches):
                      </span>
                      <span className="text-[9px] text-[#ff4970] font-black uppercase tracking-wider">
                        In-Stock: M L XL
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`w-9 h-9 text-xs font-semibold tracking-wider transition-all duration-150 border rounded-full flex items-center justify-center focus:outline-none cursor-pointer ${
                            selectedSize === size
                              ? 'bg-stone-900 text-white border-stone-900 scale-105 shadow-md font-bold'
                              : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-250'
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
                    <span className="block text-[10px] font-extrabold text-stone-900 tracking-wider uppercase mb-2">
                      Selected Shade:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((color) => (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          className={`px-3 py-1.5 text-[10px] font-bold tracking-wider transition-all duration-150 border rounded-sm focus:outline-none cursor-pointer uppercase ${
                            selectedColor === color
                              ? 'bg-stone-900 text-white border-stone-900 scale-102 font-bold'
                              : 'bg-white hover:bg-stone-100 text-stone-600 border-stone-200'
                          }`}
                          id={`color-opt-${color.replace(/\s+/g, '-').toLowerCase()}`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 animate-fadeIn bg-stone-50 border border-stone-200 rounded-xs p-4 text-[11px] leading-relaxed text-stone-700 select-text">
                  <div className="flex items-center space-x-1.5 mb-1">
                    <Info size={13} className="text-[#ff4970]" />
                    <span className="font-extrabold text-[#ff4970] uppercase tracking-wider text-[10px]">The Earthbound Essence Mandate</span>
                  </div>
                  <p className="text-stone-500 leading-normal mb-2 text-[10.5px]">
                    Thank you for your interest in purchasing our bespoke linen abayas. Before you proceed, please take a quick moment to read this:
                  </p>
                  
                  <div>
                    <span className="block font-black uppercase tracking-wide text-stone-900 mb-0.5">• Colour Disclaimer:</span>
                    <span className="text-stone-550 block pl-2">Actual color drapes may vary slightly due to natural dye variations, studio photography environment, and screens.</span>
                  </div>

                  <div>
                    <span className="block font-black uppercase tracking-wide text-stone-900 mb-0.5">• Material Note:</span>
                    <span className="text-stone-550 block pl-2">As this piece is crafted from 100% pure linen, you may notice tiny natural knots or 'slubs' in the weave, which are not defects but the beautiful signature signature of high-quality organic fabrics. Linen softens beautifully and hangs better after first wash.</span>
                  </div>

                  <div>
                    <span className="block font-black uppercase tracking-wide text-stone-900 mb-0.5">• Return & Exchange:</span>
                    <span className="text-stone-550 block pl-2">To request support, please record a continuous clear video of unboxing and inspect the seal. Your order number will secure quick returns.</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quantity Selector + Add to Cart block */}
            <div className="pt-4 border-t border-stone-200 mt-auto">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                
                {/* Quantity Buttons */}
                <div className="flex items-center justify-between border border-stone-300 rounded-full bg-white select-none px-1.5 py-1 min-w-[110px]">
                  <button
                    onClick={decrementQty}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors focus:outline-none cursor-pointer"
                    aria-label="Reduce abaya quantity"
                    id="qty-decrement-btn"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="px-2 font-black font-sans text-stone-900 text-xs">
                    {quantity}
                  </span>
                  <button
                    onClick={incrementQty}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors focus:outline-none cursor-pointer"
                    aria-label="Increase abaya quantity"
                    id="qty-increment-btn"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                {/* Submit bag button */}
                <button
                  onClick={handleAddSubmit}
                  disabled={addedMessage}
                  className={`flex-1 text-[10px] font-black tracking-widest uppercase py-4 px-6 rounded-full shadow-md transition-all duration-300 flex items-center justify-center space-x-2 focus:outline-none cursor-pointer ${
                    addedMessage
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-950 hover:bg-stone-850 text-white hover:shadow-lg'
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

              {/* Instant purchase Buy it now pill details */}
              <button
                onClick={handleAddSubmit}
                className="w-full text-center mt-3 bg-stone-950 hover:bg-[#ff4970] hover:text-white font-black tracking-[0.25em] text-[10px] uppercase py-3.5 rounded-full transition-all duration-300 cursor-pointer shadow-sm focus:outline-none"
              >
                BUY IT NOW
              </button>
            </div>
          </div>
        </motion.div>
      </div>
      )}

      {/* Keyboard listeners for lightbox navigation */}
      {(() => {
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
        return null;
      })()}

      {/* Premium Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {isLightboxOpen && product && (
          <div className="fixed inset-0 z-[120] flex flex-col items-center justify-between bg-stone-950/98 backdrop-blur-md select-none font-sans">
            {/* Close handler backdrop */}
            <div className="absolute inset-0 z-0" onClick={() => setIsLightboxOpen(false)} />

            {/* Top Toolbar */}
            <div className="w-full max-w-7xl mx-auto flex items-center justify-between p-4 md:p-6 z-10 relative">
              <div className="flex flex-col text-left">
                <span className="text-[9px] font-bold text-[#ff4970] tracking-[0.25em] uppercase">FUSTAANN / ፉስታን</span>
                <h4 className="text-white text-xs font-medium tracking-wide uppercase line-clamp-1 mt-0.5">
                  {product.name}
                </h4>
              </div>
              
              <div className="flex items-center gap-2">
                {/* Zoom toggle button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsZoomed(!isZoomed);
                  }}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-[#ff4970] text-white transition-all cursor-pointer border border-white/10 flex items-center justify-center"
                  title={isZoomed ? "Zoom out / አሳንስ" : "Zoom in / አሳድግ"}
                >
                  {isZoomed ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>

                {/* Close Button */}
                <button
                  onClick={() => setIsLightboxOpen(false)}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-[#ff4970] text-white transition-all cursor-pointer border border-white/10 flex items-center justify-center"
                  title="Close / ዝጋ"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Main Stage with Navigation Arrows */}
            <div className="flex-1 w-full flex items-center justify-between px-3 md:px-8 relative z-10">
              {/* Prev Button */}
              {allImages.length > 1 && (
                <button
                  onClick={(e) => handlePrev(e)}
                  className="p-3 rounded-full bg-stone-900/80 hover:bg-[#ff4970] text-white transition-all border border-white/10 cursor-pointer disabled:opacity-40 shrink-0 z-20 flex items-center justify-center"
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
                  className={`max-h-[70vh] md:max-h-[76vh] max-w-full rounded-xs shadow-2xl transition-all duration-300 ${
                    isZoomed ? 'cursor-zoom-out object-contain' : 'cursor-zoom-in object-contain'
                  }`}
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Next Button */}
              {allImages.length > 1 && (
                <button
                  onClick={(e) => handleNext(e)}
                  className="p-3 rounded-full bg-stone-900/80 hover:bg-[#ff4970] text-white transition-all border border-white/10 cursor-pointer disabled:opacity-40 shrink-0 z-20 flex items-center justify-center"
                  aria-label="Next image"
                >
                  <ChevronRight size={18} />
                </button>
              )}
            </div>

            {/* Bottom Gallery Slider / Thumbnails & Counter */}
            <div className="w-full max-w-7xl mx-auto flex flex-col items-center gap-3 p-4 md:p-6 z-10 relative">
              {/* Text Counter */}
              <span className="text-white/60 text-[10px] font-black tracking-widest uppercase">
                {activeIndex + 1} / {allImages.length} • {product.zoomMaterial || "Modest Collection"}
              </span>

              {/* Thumbnails indicator */}
              {allImages.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1">
                  {allImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveImg(imgUrl);
                        setIsZoomed(false);
                      }}
                      className={`w-10 h-14 rounded overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                        activeImg === imgUrl
                          ? 'border-[#ff4970] scale-105 shadow-lg'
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
    </AnimatePresence>
  );
}
