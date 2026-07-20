/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, ArrowRight, ArrowLeft, Lock, Calendar, CreditCard, Send, ShieldCheck, ShoppingBag, UploadCloud, Trash2, Image as ImageIcon } from 'lucide-react';
import { CartItem } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onClearCart: () => void;
  telegramRecipient: string;
  onUpdateTelegramRecipient: (val: string) => void;
  cbeAccount: string;
  telebirrNumber: string;
  orders?: any[];
  onOrderCreated?: (order: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    paymentMethod: string;
    totalAmount: number;
    items: Array<{ name: string; price: number; quantity: number }>;
    date: string;
    status: string;
    receiptImage?: string;
  }) => void;
}

type CheckoutStep = 'shipping' | 'payment' | 'completed';

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  onClearCart,
  telegramRecipient,
  onUpdateTelegramRecipient,
  cbeAccount,
  telebirrNumber,
  orders = [],
  onOrderCreated
}: CheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>('shipping');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: 'Addis Ababa',
    country: 'Ethiopia',
    paymentMethod: 'telebirr', // 'telebirr' | 'cbe' | 'card'
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    bankingName: ''
  });

  const [receiptImage, setReceiptImage] = useState<string | undefined>(undefined);
  const [dragActive, setDragActive] = useState(false);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [generatedOrderNumber, setGeneratedOrderNumber] = useState('');

  const handleReceiptFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleReceiptFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleReceiptFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name] : '' }));
    }
  };

  const validateShipping = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full Name is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email Address is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please specify a valid email address";
    }
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!formData.address.trim()) newErrors.address = "Delivery address is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePayment = () => {
    const newErrors: { [key: string]: string } = {};
    if (formData.paymentMethod === 'card') {
      if (!formData.cardNumber.trim()) newErrors.cardNumber = "Card Number is required";
      if (!formData.cardExpiry.trim()) newErrors.cardExpiry = "Expiry Date is required";
      if (!formData.cardCvv.trim()) newErrors.cardCvv = "CVV is required";
    } else {
      if (!formData.bankingName.trim()) newErrors.bankingName = "Account/Registered name is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const toPaymentMethod = () => {
    if (validateShipping()) {
      setStep('payment');
    }
  };

  const submitOrder = () => {
    if (validatePayment()) {
      // Find the next sequential web order number
      const webOrders = (orders || []).filter(o => o.id && o.id.startsWith("HWL-WEB-"));
      let nextNum = 1001;
      webOrders.forEach(o => {
        const part = o.id.replace("HWL-WEB-", "");
        const num = parseInt(part, 10);
        if (!isNaN(num) && num >= nextNum) {
          nextNum = num + 1;
        }
      });
      const orderNum = `HWL-WEB-${nextNum}`;
      setGeneratedOrderNumber(orderNum);
      
      if (onOrderCreated) {
        onOrderCreated({
          id: orderNum,
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          paymentMethod: formData.paymentMethod,
          totalAmount: subtotal,
          items: cartItems.map(item => ({
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity
          })),
          date: new Date().toISOString().split('T')[0],
          status: 'Pending',
          receiptImage: receiptImage
        });
      }

      setStep('completed');
    }
  };

  const closeAndReset = () => {
    if (step === 'completed') {
      onClearCart();
    }
    setReceiptImage(undefined);
    onClose();
    setStep('shipping');
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto font-sans text-left">
        {/* Backdrop filter overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAndReset}
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
          id="checkout-backdrop"
        />

        {/* Form panel container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative bg-white w-full max-w-3xl rounded-sm shadow-2xl overflow-hidden z-10 flex flex-col md:flex-row border border-stone-100 max-h-[92vh]"
          id="checkout-module"
        >
          {/* Close button top right */}
          <button
            onClick={closeAndReset}
            className="absolute right-4 top-4 p-2 bg-stone-100/80 hover:bg-stone-200/80 text-stone-700 rounded-full border border-stone-200/50 hover:text-stone-950 transition-colors z-20 focus:outline-none"
            aria-label="Dismiss checkout modal"
            id="close-checkout-btn"
          >
            <X size={15} />
          </button>

          {/* Left panel: Form fields wizard (2/3 width) */}
          <div className="w-full md:w-3/5 p-6 md:p-8 overflow-y-auto max-h-[60vh] md:max-h-[92vh]">
            {/* Step Indicators bar */}
            <div className="flex items-center space-x-2 mb-6 select-none">
              <span className={`text-[10px] uppercase tracking-wider font-extrabold ${step === 'shipping' ? 'text-stone-900' : 'text-stone-300'}`}>
                1. Delivery
              </span>
              <span className="text-stone-300 text-xs">/</span>
              <span className={`text-[10px] uppercase tracking-wider font-extrabold ${step === 'payment' ? 'text-stone-900' : 'text-stone-300'}`}>
                2. Settlement
              </span>
              <span className="text-stone-300 text-xs">/</span>
              <span className={`text-[10px] uppercase tracking-wider font-extrabold ${step === 'completed' ? 'text-stone-900' : 'text-stone-300'}`}>
                3. Receipt
              </span>
            </div>

            {/* STEP 1: Shipping Addresses */}
            {step === 'shipping' && (
              <div id="checkout-step-shipping">
                <h3 className="text-base font-black uppercase text-stone-900 tracking-wider mb-4">
                  Delivery Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1.5">
                      Full Recipient Name *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="e.g. Aliah Mohammed"
                      className={`w-full text-xs font-semibold px-3.5 py-3 border rounded-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 transition-colors ${
                        errors.fullName ? 'border-red-400' : 'border-stone-200'
                      }`}
                      id="input-full-name"
                    />
                    {errors.fullName && <p className="text-[10px] text-red-500 font-semibold mt-1">{errors.fullName}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="e.g. aliah@gmail.com"
                        className={`w-full text-xs font-semibold px-3.5 py-3 border rounded-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 transition-colors ${
                          errors.email ? 'border-red-400' : 'border-stone-200'
                        }`}
                        id="input-email"
                      />
                      {errors.email && <p className="text-[10px] text-red-500 font-semibold mt-1">{errors.email}</p>}
                    </div>

                    <div>
                      <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1.5">
                        Contact Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="e.g. +251 911 234 567"
                        className={`w-full text-xs font-semibold px-3.5 py-3 border rounded-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 transition-colors ${
                          errors.phone ? 'border-red-400' : 'border-stone-200'
                        }`}
                        id="input-phone"
                      />
                      {errors.phone && <p className="text-[10px] text-red-500 font-semibold mt-1">{errors.phone}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1.5">
                      Fulfillment Street Address *
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="e.g. Bole Subcity, Kebele 12, Block 41, House 104"
                      className={`w-full text-xs font-semibold px-3.5 py-3 border rounded-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 transition-colors ${
                        errors.address ? 'border-red-400' : 'border-stone-200'
                      }`}
                      id="input-address"
                    />
                    {errors.address && <p className="text-[10px] text-red-500 font-semibold mt-1">{errors.address}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1.5">
                        City / Region
                      </label>
                      <select
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full text-xs font-semibold px-3.5 py-3 border border-stone-200 rounded-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 transition-colors"
                        id="select-city"
                      >
                        <option value="Addis Ababa">Addis Ababa</option>
                        <option value="Dire Dawa">Dire Dawa</option>
                        <option value="Bahir Dar">Bahir Dar</option>
                        <option value="Hawassa">Hawassa</option>
                        <option value="Adama">Adama</option>
                        <option value="Gondar">Gondar</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1.5">
                        Country
                      </label>
                      <input
                        type="text"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        placeholder="Ethiopia"
                        disabled
                        className="w-full text-xs font-semibold px-3.5 py-3 border border-stone-200 rounded-sm bg-stone-100 text-stone-500 uppercase select-none cursor-not-allowed"
                        id="input-country"
                      />
                    </div>
                  </div>

                  <button
                    onClick={toPaymentMethod}
                    className="w-full text-xs font-black tracking-widest uppercase py-3.5 px-4 bg-stone-950 hover:bg-stone-850 text-white rounded-sm mt-6 shadow-md transition-all flex items-center justify-center space-x-2 group focus:outline-none"
                    id="shipping-next-btn"
                  >
                    <span>Proceed to Settlement</span>
                    <ArrowRight size={13} className="group-hover:translate-x-1 duration-150" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Local Payment / Banking Selectors */}
            {step === 'payment' && (
              <div id="checkout-step-payment">
                <h3 className="text-base font-black uppercase text-stone-900 tracking-wider mb-4">
                  Settlement Gateway
                </h3>

                {/* Prominent Payment Amount Display */}
                <div className="bg-stone-50 border border-stone-200 p-4 rounded-xs mb-5 flex justify-between items-center select-none shadow-3xs">
                  <div>
                    <span className="block text-[10px] text-stone-500 font-extrabold uppercase tracking-widest">የሚከፈልበት ጠቅላላ ዋጋ / Total Amount due</span>
                    <span className="text-[11px] text-stone-400 font-medium leading-none mt-1 inline-block">Please settle exact amount to process delivery</span>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-black text-stone-950 font-sans tracking-tight">Br {subtotal.toLocaleString('en-US')}</span>
                  </div>
                </div>

                {/* Sub-Selection Tab card */}
                <div className="grid grid-cols-3 gap-2.5 mb-5 select-none">
                  <button
                    type="button"
                    onClick={() => {
                      setFormData((p) => ({ ...p, paymentMethod: 'telebirr' }));
                      setErrors({});
                    }}
                    className={`p-3 text-[10px] font-black border text-center rounded-sm tracking-wider uppercase transition-all ${
                      formData.paymentMethod === 'telebirr'
                        ? 'bg-stone-950 text-white border-stone-950 scale-102 shadow-xs'
                        : 'bg-stone-50 hover:bg-white text-stone-600 border-stone-250'
                    }`}
                    id="pay-opt-telebirr"
                  >
                    Telebirr
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData((p) => ({ ...p, paymentMethod: 'cbe' }));
                      setErrors({});
                    }}
                    className={`p-3 text-[10px] font-black border text-center rounded-sm tracking-wider uppercase transition-all ${
                      formData.paymentMethod === 'cbe'
                        ? 'bg-stone-950 text-white border-stone-950 scale-102 shadow-xs'
                        : 'bg-stone-50 hover:bg-white text-stone-600 border-stone-250'
                    }`}
                    id="pay-opt-cbe"
                  >
                    CBE Birr
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData((p) => ({ ...p, paymentMethod: 'card' }));
                      setErrors({});
                    }}
                    className={`p-3 text-[10px] font-black border text-center rounded-sm tracking-wider uppercase transition-all ${
                      formData.paymentMethod === 'card'
                        ? 'bg-stone-950 text-white border-stone-950 scale-102 shadow-xs'
                        : 'bg-stone-50 hover:bg-white text-stone-600 border-stone-250'
                    }`}
                    id="pay-opt-card"
                  >
                    Card Payment
                  </button>
                </div>

                {/* Gateway Detail info depending on Choice */}
                {formData.paymentMethod === 'telebirr' && (
                  <div className="bg-stone-50 p-4 rounded-sm border border-stone-200/50 mb-4 animate-fadeIn" id="telebirr-method-info">
                    <div className="mb-3.5 pb-2.5 border-b border-stone-200/40 select-none">
                      <span className="block text-[10px] text-sky-950 font-black uppercase tracking-widest">የቴሌብር አከፋፈል መመሪያ / Telebirr Payment Instructions</span>
                      <p className="text-[11px] text-sky-800 leading-relaxed mt-1">
                        እባክዎ <span className="font-extrabold text-sky-950">Br {subtotal.toLocaleString('en-US')}</span> ወደሚከተለው የቴሌብር ስልክ ቁጥር ያስተላልፉ፡
                      </p>
                      <p className="text-xs font-black text-stone-900 bg-white border border-stone-200 p-2 rounded-xs mt-2 text-center select-all font-mono tracking-wider">
                        📱 Telebirr Phone: {telebirrNumber} (Hawlet Collection Modest Boutique)
                      </p>
                    </div>
                    <div>
                      <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">
                        የከፋዩ ስም (Telebirr Registered Account Name) *
                      </label>
                      <input
                        type="text"
                        name="bankingName"
                        value={formData.bankingName}
                        onChange={handleInputChange}
                        placeholder="e.g. Aliah Mohammed"
                        className={`w-full text-xs font-semibold px-3 py-2.5 border rounded-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 transition-colors ${
                          errors.bankingName ? 'border-red-400' : 'border-stone-250'
                        }`}
                        id="input-telebirr-name"
                      />
                      {errors.bankingName && <p className="text-[10px] text-red-500 font-semibold mt-1">{errors.bankingName}</p>}
                    </div>
                  </div>
                )}

                {formData.paymentMethod === 'cbe' && (
                  <div className="bg-stone-50 p-4 rounded-sm border border-stone-200/50 mb-4 animate-fadeIn" id="cbe-method-info">
                    <div className="mb-3.5 pb-2.5 border-b border-stone-200/40 select-none">
                      <span className="block text-[10px] text-stone-950 font-black uppercase tracking-widest">የንግድ ባንክ አከፋፈል መመሪያ / CBE Bank Transfer Instructions</span>
                      <p className="text-[11px] text-stone-800 leading-relaxed mt-1">
                        እባክዎ <span className="font-extrabold text-stone-950">Br {subtotal.toLocaleString('en-US')}</span> በሞባይል ባንኪንግ ወይም በአካል ወደሚከተለው የባንክ ሂሳብ ያስተላልፉ፡
                      </p>
                      <p className="text-xs font-black text-stone-900 bg-white border border-stone-200 p-2 rounded-xs mt-2 text-center select-all font-mono tracking-wider">
                        🏦 CBE Account: {cbeAccount} (Hawlet Collection Modest Boutique)
                      </p>
                    </div>
                    <div>
                      <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">
                        የከፋዩ ሙሉ ስም (CBE Sender Registered Name) *
                      </label>
                      <input
                        type="text"
                        name="bankingName"
                        value={formData.bankingName}
                        onChange={handleInputChange}
                        placeholder="e.g. Aliah Mohammed"
                        className={`w-full text-xs font-semibold px-3 py-2.5 border rounded-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 transition-colors ${
                          errors.bankingName ? 'border-red-400' : 'border-stone-250'
                        }`}
                        id="input-cbe-name"
                      />
                      {errors.bankingName && <p className="text-[10px] text-red-500 font-semibold mt-1">{errors.bankingName}</p>}
                    </div>
                  </div>
                )}

                {/* Drag and Drop or Browse File Upload Receipt Zone */}
                {(formData.paymentMethod === 'telebirr' || formData.paymentMethod === 'cbe') && (
                  <div className="mb-4 text-left">
                    <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1.5">
                      የክፍያ ማረጋገጫ ፎቶ / Transfer Receipt Photo
                    </label>
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => {
                        const fileInput = document.getElementById('receipt-file-input');
                        if (fileInput) fileInput.click();
                      }}
                      className={`relative border-2 border-dashed rounded-md p-4 transition-all text-center cursor-pointer ${
                        dragActive ? 'border-stone-900 bg-stone-50' : 'border-stone-250 hover:bg-neutral-50 bg-white'
                      }`}
                    >
                      <input
                        type="file"
                        id="receipt-file-input"
                        accept="image/*"
                        onChange={handleReceiptUpload}
                        className="hidden"
                      />
                      
                      {receiptImage ? (
                        <div className="flex flex-col items-center space-y-2">
                          <span className="text-[10px] text-emerald-600 font-extrabold flex items-center justify-center space-x-1 uppercase">
                            <CheckCircle size={12} />
                            <span>ደረሰኝ ተጭኗል / Receipt Photo Uploaded</span>
                          </span>
                          <div className="relative inline-block border border-stone-200 rounded-sm overflow-hidden bg-white max-w-[176px] shadow-3xs">
                            <img src={receiptImage} alt="Receipt preview" className="max-h-24 object-contain mx-auto" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                setReceiptImage(undefined);
                                const fileInput = document.getElementById('receipt-file-input') as HTMLInputElement;
                                if (fileInput) fileInput.value = '';
                              }}
                              className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-black/95 text-white rounded-full transition-colors focus:outline-none"
                              title="Remove image"
                            >
                              <X size={10} />
                            </button>
                          </div>
                          <span className="text-[9px] text-stone-400 font-semibold">(Click preview to change receipt image)</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-2 select-none">
                          <UploadCloud size={24} className="text-stone-400 animate-pulse mb-1.5" />
                          <p className="text-[10.5px] font-bold text-stone-850 uppercase tracking-wide leading-none mb-1">
                            የከፈሉበትን ደረሰኝ ወይም ፎቶ እዚህ ይጫኑ (Click/Drag Receipt Photo)
                          </p>
                          <p className="text-[9px] text-stone-400 leading-none">
                            Supports JPG, PNG, screenshots or camera captures
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {formData.paymentMethod === 'card' && (
                  <div className="space-y-4 animate-fadeIn mb-4" id="card-method-info">
                    <div>
                      <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">
                        Cardholder&apos;s Full Name
                      </label>
                      <input
                        type="text"
                        placeholder="Aliah Mohammed"
                        value={formData.fullName}
                        disabled
                        className="w-full text-xs font-semibold px-3.5 py-3 border border-stone-200 bg-stone-100 text-stone-500 rounded-sm cursor-not-allowed uppercase"
                        id="disabled-cardholder-name"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">
                        Card Number *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="cardNumber"
                          value={formData.cardNumber}
                          onChange={handleInputChange}
                          maxLength={19}
                          placeholder="4128 •••• •••• 9081"
                          className={`w-full text-xs font-semibold pl-10 pr-3.5 py-3 border rounded-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 transition-colors ${
                            errors.cardNumber ? 'border-red-400' : 'border-stone-200'
                          }`}
                          id="input-card-number"
                        />
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400">
                          <CreditCard size={15} />
                        </div>
                      </div>
                      {errors.cardNumber && <p className="text-[10px] text-red-500 font-semibold mt-1">{errors.cardNumber}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">
                          Expiry Date *
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            name="cardExpiry"
                            value={formData.cardExpiry}
                            onChange={handleInputChange}
                            maxLength={5}
                            placeholder="MM/YY"
                            className={`w-full text-xs font-semibold pl-10 pr-3.5 py-3 border rounded-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 transition-colors ${
                              errors.cardExpiry ? 'border-red-400' : 'border-stone-200'
                            }`}
                            id="input-card-expiry"
                          />
                          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400">
                            <Calendar size={15} />
                          </div>
                        </div>
                        {errors.cardExpiry && <p className="text-[10px] text-red-500 font-semibold mt-1">{errors.cardExpiry}</p>}
                      </div>

                      <div>
                        <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">
                          Security CVV *
                        </label>
                        <div className="relative">
                          <input
                            type="password"
                            name="cardCvv"
                            value={formData.cardCvv}
                            onChange={handleInputChange}
                            maxLength={3}
                            placeholder="•••"
                            className={`w-full text-xs font-semibold pl-10 pr-3.5 py-3 border rounded-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-600 transition-colors ${
                              errors.cardCvv ? 'border-red-400' : 'border-stone-200'
                            }`}
                            id="input-card-cvv"
                          />
                          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400">
                            <Lock size={15} />
                          </div>
                        </div>
                        {errors.cardCvv && <p className="text-[10px] text-red-500 font-semibold mt-1">{errors.cardCvv}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation indicators */}
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setStep('shipping');
                      setErrors({});
                    }}
                    className="flex-1 text-xs font-black tracking-widest uppercase py-3.5 px-4 border border-stone-250 text-stone-700 hover:bg-neutral-50 rounded-sm transition-all flex items-center justify-center space-x-2 focus:outline-none"
                    id="payment-back-btn"
                  >
                    <ArrowLeft size={13} />
                    <span>Back to Delivery</span>
                  </button>

                  <button
                    onClick={submitOrder}
                    className="flex-1 text-xs font-black tracking-widest uppercase py-3.5 px-4 bg-stone-950 hover:bg-stone-850 text-white rounded-sm shadow-md transition-all flex items-center justify-center space-x-2 focus:outline-none"
                    id="payment-submit-btn"
                  >
                    <span>Finalize Order</span>
                    <Send size={13} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Beautiful simulated receipts page */}
            {step === 'completed' && (
              <div id="checkout-step-receipt" className="text-center py-6 select-none">
                <div className="flex justify-center mb-4">
                  <CheckCircle size={48} className="text-emerald-500 fill-emerald-50 animate-bounce" />
                </div>
                <h3 className="text-lg font-black text-stone-900 tracking-wider uppercase mb-1">
                  Thank You, {formData.fullName}!
                </h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed mb-6">
                  Your purchase with Hawlet Collection is finalized! We have dispatched an confirmation email to <span className="text-stone-900 font-semibold">{formData.email}</span> with tracking.
                </p>

                {/* Fine Receipt Box */}
                <div className="border border-stone-200 bg-neutral-50 p-5 rounded-xs text-left text-xs text-stone-700 leading-normal max-w-md mx-auto relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 w-12 h-12 bg-neutral-100 rotate-45 border border-stone-200" />
                  
                  <div className="flex justify-between border-b border-stone-200/60 pb-2.5 mb-2.5">
                    <div>
                      <span className="text-[10px] text-stone-400 font-bold uppercase block tracking-wider">Order Reference</span>
                      <span className="font-extrabold text-stone-900 font-mono tracking-wide">{generatedOrderNumber}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-stone-400 font-bold uppercase block tracking-wider">Settlement Way</span>
                      <span className="font-black text-stone-900 uppercase font-mono tracking-wide">{formData.paymentMethod}</span>
                    </div>
                  </div>

                  {/* Summary of items */}
                  <div className="mb-4">
                    <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block mb-1.5">Purchased Pieces ({cartItems.reduce((acc, item) => acc + item.quantity, 0)})</span>
                    <div className="space-y-1">
                      {cartItems.map((item) => (
                        <div key={item.id} className="flex justify-between items-baseline text-stone-600">
                          <span className="line-clamp-1 flex-1 pr-4">{item.product.name} (Size: {item.selectedSize}, Qty: {item.quantity})</span>
                          <span className="font-semibold text-stone-800 shrink-0">Br {(item.product.price * item.quantity).toLocaleString('en-US')}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pricing grid */}
                  <div className="border-t border-stone-200/60 pt-2.5 space-y-1.5">
                    <div className="flex justify-between text-[11px] text-stone-500 font-medium">
                      <span>Delivery (Fast Dispatch)</span>
                      <span className="text-emerald-600 font-black uppercase text-[10px]">FREE</span>
                    </div>
                    <div className="flex justify-between text-xs font-black text-stone-900 bg-stone-200/30 p-1.5 rounded-sm">
                      <span>Grand Total Settlement</span>
                      <span className="font-black tracking-wider text-stone-950 font-sans">
                        Br {subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  {/* Shipping summary */}
                  <div className="mt-4 pt-3 border-t border-stone-200/60">
                    <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block mb-1">Shipping Destination</span>
                    <p className="text-stone-700 font-medium mb-1 leading-tight">{formData.address}</p>
                    <p className="text-[11px] text-stone-500 font-bold">{formData.city}, {formData.country}</p>
                  </div>

                  {receiptImage && (
                    <div className="mt-3 pt-3 border-t border-stone-200/60">
                      <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block mb-1.5">የተላከ የክፍያ ደረሰኝ / Attached Receipt</span>
                      <div className="inline-block border border-stone-200 rounded-sm overflow-hidden bg-white p-1">
                        <img src={receiptImage} alt="Payment Receipt" className="max-h-20 object-contain" />
                      </div>
                    </div>
                  )}

                  <div className="mt-3 text-[10px] text-stone-400 font-bold border-t border-stone-200/60 pt-2.5 flex justify-between">
                    <span>Estimated Arrival:</span>
                    <span className="text-stone-900">3 - 5 Domestic business days</span>
                  </div>
                </div>

                {/* Order Success Notice Info Box */}
                <div className="mt-6 border border-emerald-100 bg-emerald-50/40 p-5 rounded-sm text-left max-w-md mx-auto relative select-none" id="order-success-notice">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-emerald-500 text-white rounded-full shrink-0">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase text-emerald-950 tracking-wider font-sans">ትዕዛዝዎ በተሳካ ሁኔታ ተጠናቋል (Order Placed Successfully)</h4>
                      <p className="text-[11px] text-emerald-900 leading-relaxed mt-1 font-semibold">
                        ትዕዛዝዎ በተሳካ ሁኔታ ተመዝግቧል። ወደ ዋናው ድረ-ገጽ ለመመለስ <span className="font-extrabold text-emerald-950">"Continue Shopping"</span> የሚለውን ይጫኑ።
                      </p>
                      <p className="text-[10px] text-emerald-600 leading-normal mt-1 font-medium font-sans">
                        Your order has been registered successfully. Click "Continue Shopping" to return to the home page.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={closeAndReset}
                  className="mt-6 border-2 border-stone-900 bg-stone-900 hover:bg-transparent hover:text-stone-950 text-white text-xs font-black tracking-widest uppercase py-3.5 px-8 rounded-xs transition-all focus:outline-none cursor-pointer w-full max-w-md shadow-xs"
                  id="checkout-receipt-close"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </div>

          {/* Right panel: Static order summary preview (1/3 width, hidden in receipt step and hidden on small devices) */}
          {step !== 'completed' && (
            <div className="hidden md:flex md:w-2/5 bg-stone-50 border-l border-stone-200/80 p-6 md:p-8 flex-col justify-between max-h-[92vh] overflow-y-auto">
              <div>
                <h4 className="text-xs font-black uppercase text-stone-900 tracking-widest mb-4 flex items-center space-x-1">
                  <ShoppingBag size={14} className="text-stone-700" />
                  <span>Item Summary ({cartItems.reduce((acc, item) => acc + item.quantity, 0)})</span>
                </h4>

                {/* Items loop */}
                <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-2">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center text-xs">
                      <div className="h-12 w-10 shrink-0 border border-stone-200 bg-white rounded-xs overflow-hidden">
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="ml-3 flex-1 text-left">
                        <h5 className="font-bold text-stone-900 line-clamp-1 pr-1">{item.product.name}</h5>
                        <p className="text-[10px] text-stone-400 font-bold tracking-wider uppercase mt-0.5">
                          Size: {item.selectedSize} / Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="font-extrabold text-stone-900 shrink-0 ml-1">
                        Br {(item.product.price * item.quantity).toLocaleString('en-US')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Summary */}
              <div className="border-t border-stone-200/80 pt-4 mt-6">
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-stone-500 font-medium">
                    <span>Order Subtotal</span>
                    <span>Br {subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-stone-500 font-medium">
                    <span>Fast Delivery</span>
                    <span className="text-emerald-600 font-black uppercase text-[10px]">FREE</span>
                  </div>
                  <div className="border-t border-stone-200 pt-2 flex justify-between text-sm text-stone-950 font-black tracking-wider uppercase leading-none">
                    <span>Grand Total</span>
                    <span>Br {subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="bg-white/80 border border-stone-200 rounded-sm p-3 flex items-start space-x-2.5 mt-5">
                  <ShieldCheck size={16} className="text-stone-800 shrink-0 mt-0.5" />
                  <p className="text-[9px] text-stone-500 leading-normal">
                    This is a highly polished 3D secure e-commerce sandbox simulation. Payments are secured via local CBE/Telebirr APIs or international payment security procedures.
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );
}
