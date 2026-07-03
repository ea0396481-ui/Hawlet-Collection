/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trash2, ShoppingBag, Plus, Minus, CreditCard, Lock } from 'lucide-react';
import { CartItem } from '../types';
import ImageWithFallback from './ImageWithFallback';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQty: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onCheckout
}: CartDrawerProps) {
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-sans">
          {/* Backdrop click closer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-900/20 transition-opacity"
            id="cart-drawer-backdrop"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            {/* Slideout Panel sheet */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 280 }}
              className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full border-l border-stone-200"
              id="cart-drawer-panel"
            >
              {/* Drawer Title header */}
              <div className="px-6 py-5 border-b border-stone-100 flex justify-between items-center bg-stone-50 select-none">
                <div className="flex items-center space-x-2">
                  <ShoppingBag size={18} className="text-stone-800" />
                  <h2 className="text-sm font-black tracking-widest text-stone-900 uppercase">
                    Your Shopping Bag ({cartItems.reduce((acc, item) => acc + item.quantity, 0)})
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 px-1.5 rounded-full hover:bg-stone-200 hover:text-stone-950 text-stone-500 transition-colors focus:outline-none"
                  aria-label="Close shopping bag drawer"
                  id="cart-drawer-closer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Items List scroll view */}
              <div className="flex-1 overflow-y-auto py-5 px-6">
                {cartItems.length === 0 ? (
                  <div className="h-full flex flex-col justify-center items-center text-center py-10 select-none">
                    <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center border border-stone-200/50 mb-4 text-stone-400">
                      <ShoppingBag size={24} className="stroke-1" />
                    </div>
                    <h3 className="text-stone-800 font-extrabold text-sm tracking-wider uppercase mb-1">
                      Your Shopping Bag is Empty
                    </h3>
                    <p className="text-stone-500 text-xs max-w-xs leading-relaxed">
                      We offer premium modest attire custom woven using luxurious threads. Browse our catalog to fill your bag.
                    </p>
                    <button
                      onClick={onClose}
                      className="mt-6 border border-stone-900 hover:bg-stone-900 hover:text-white text-stone-950 px-6 py-2.5 text-[11px] font-bold uppercase tracking-widest rounded-sm transition-all focus:outline-none focus:ring-1 focus:ring-stone-500"
                      id="cart-drawer-continue-shopping-btn"
                    >
                      Browse New Additions
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cartItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex py-4 border-b border-stone-100"
                        id={`cart-item-${item.id}`}
                      >
                        {/* Thumbnail image */}
                        <div className="h-20 w-16 shrink-0 overflow-hidden border border-stone-100 bg-stone-50 rounded-xs">
                          <ImageWithFallback
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        {/* Text detail section */}
                        <div className="ml-4 flex-1 flex flex-col text-left">
                          <div className="flex justify-between">
                            <h4 className="text-xs font-bold text-stone-900 leading-tight line-clamp-2 pr-2">
                              {item.product.name}
                            </h4>
                            <button
                              onClick={() => onRemoveItem(item.id)}
                              className="text-stone-400 hover:text-red-600 transition-colors p-1"
                              aria-label={`Delete ${item.product.name} from shopping bag`}
                              id={`delete-cart-item-${item.id}`}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>

                          {/* Specific configurations */}
                          <div className="mt-1 flex flex-wrap gap-x-2.5 text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                            <span>Size (Length): {item.selectedSize}</span>
                            <span>•</span>
                            <span>Color: {item.selectedColor}</span>
                          </div>

                          {/* Controls row */}
                          <div className="flex items-center justify-between mt-auto pt-2">
                            <div className="flex items-center border border-stone-200 rounded-sm scale-90 -ml-1">
                              <button
                                onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                                className="px-2 py-1 text-stone-500 hover:text-stone-900 transition-colors"
                                aria-label="Decrease quantity"
                                id={`dec-qty-${item.id}`}
                              >
                                <Minus size={10} />
                              </button>
                              <span className="px-2 text-stone-800 font-extrabold text-xs">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                                className="px-2 py-1 text-stone-500 hover:text-stone-900 transition-colors"
                                aria-label="Increase quantity"
                                id={`inc-qty-${item.id}`}
                              >
                                <Plus size={10} />
                              </button>
                            </div>
                            
                            <span className="text-stone-900 font-black text-xs tracking-wide">
                              Br {(item.product.price * item.quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Checkout pricing sum and call-to-action */}
              {cartItems.length > 0 && (
                <div className="border-t border-stone-100 py-6 px-6 bg-stone-50">
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-xs text-stone-500 font-medium tracking-wide font-sans">
                      <span>Bag Subtotal</span>
                      <span>Br {subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-xs text-stone-500 font-medium tracking-wide font-sans">
                      <span>Shipping & duties</span>
                      <span className="text-emerald-600 font-black uppercase text-[10px] tracking-widest bg-emerald-50 px-1.5 py-0.5 rounded-sm">
                        FREE Delivery
                      </span>
                    </div>
                    <div className="border-t border-stone-200/60 pt-2 flex justify-between text-sm text-stone-900 font-black tracking-wider uppercase font-sans">
                      <span>Grand Total</span>
                      <span>Br {subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={onCheckout}
                      className="w-full text-xs font-black tracking-widest uppercase py-3.5 px-4 bg-stone-950 hover:bg-stone-800 text-white rounded-none transition-all duration-150 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-stone-500"
                      id="cart-drawer-checkout-btn"
                    >
                      <CreditCard size={14} />
                      <span>SECURE CHECKOUT</span>
                    </button>
                    
                    <div className="flex items-center justify-center space-x-1.5 pt-2 text-[10px] text-stone-400 font-extrabold uppercase tracking-widest">
                      <Lock size={11} className="text-stone-400" />
                      <span>SSL Encrypted Transaction Security</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
