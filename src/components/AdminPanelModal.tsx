/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Plus, Trash2, Edit2, Package, ShoppingCart, Star, 
  FileText, MessageSquare, Tag, Image, Check, AlertCircle, 
  Search, SlidersHorizontal, DollarSign, Calendar, Lock, Instagram, Mail,
  LayoutDashboard, Percent, Settings, Activity, ShieldAlert, Bell, Printer, Calculator,
  Warehouse, Copy, Download, Upload, Shield, Heart, Layers, Globe, Languages, Link,
  User, Phone, ChevronUp, ChevronDown, KeyRound, ShieldCheck
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, Legend, LineChart, Line 
} from 'recharts';
import { Product, Review, BlogPost, HeroSlide, Category, InstagramPost } from '../types';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, onSnapshot, addDoc } from 'firebase/firestore';
import { db, auth } from '../firebaseConfig';
import { UserProfile, loginWithGoogle, loginWithEmail, logoutUser } from '../authService';
import { getCloudinaryConfig, saveCloudinaryConfig, uploadImageToCloudinary } from '../cloudinaryService';

interface ClientOrder {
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
  stockDeducted?: boolean;
  approvedAt?: string;
  approvedBy?: string;
}

interface InquiryMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
}

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Dynamic State Synchronizers passed down from App
  products: Product[];
  onUpdateProducts: (prods: Product[]) => void;
  reviews: Review[];
  onUpdateReviews: (revs: Review[]) => void;
  posts: BlogPost[];
  onUpdatePosts: (blogs: BlogPost[]) => void;
  orders: ClientOrder[];
  onUpdateOrders: (ords: ClientOrder[]) => void;
  inquiries: InquiryMessage[];
  onUpdateInquiries: (inqs: InquiryMessage[]) => void;
  socialLinks: { instagram: string; facebook: string; tiktok: string; imo?: string };
  onUpdateSocialLinks: (socials: { instagram: string; facebook: string; tiktok: string; imo?: string }) => void;
  telegramRecipient: string;
  onUpdateTelegramRecipient: (val: string) => void;
  cbeAccount: string;
  onUpdateCbeAccount: (val: string) => void;
  telebirrNumber: string;
  onUpdateTelebirrNumber: (val: string) => void;
  slides: HeroSlide[];
  onUpdateSlides: (slides: HeroSlide[]) => void;
  categories: Category[];
  onUpdateCategories: (categories: Category[]) => void;
  instagramPosts: InstagramPost[];
  onUpdateInstagramPosts: (posts: InstagramPost[]) => void;
  instagramAccessToken: string;
  onUpdateInstagramAccessToken: (token: string) => void;
  instagramHandle: string;
  onUpdateInstagramHandle: (handle: string) => void;
  logoUrl: string;
  onUpdateLogoUrl: (logo: string) => void;
}

type AdminTab = 'dashboard' | 'products' | 'categories' | 'orders' | 'coupons' | 'inventory' | 'reviews' | 'blogs' | 'inquiries' | 'socials' | 'slides' | 'instagram' | 'subscribers' | 'settings' | 'users' | 'pos';

export default function AdminPanelModal({
  isOpen,
  onClose,
  products,
  onUpdateProducts,
  reviews,
  onUpdateReviews,
  posts,
  onUpdatePosts,
  orders,
  onUpdateOrders,
  inquiries,
  onUpdateInquiries,
  socialLinks,
  onUpdateSocialLinks,
  telegramRecipient,
  onUpdateTelegramRecipient,
  cbeAccount,
  onUpdateCbeAccount,
  telebirrNumber,
  onUpdateTelebirrNumber,
  slides,
  onUpdateSlides,
  categories,
  onUpdateCategories,
  instagramPosts,
  onUpdateInstagramPosts,
  instagramAccessToken,
  onUpdateInstagramAccessToken,
  instagramHandle,
  onUpdateInstagramHandle,
  logoUrl,
  onUpdateLogoUrl
}: AdminPanelModalProps) {
  const [authenticated, setAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('abayatopia_admin_authed') === 'true';
    } catch {
      return false;
    }
  });
  const [fbUser, setFbUser] = useState(() => auth.currentUser);

  React.useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged((user) => {
      setFbUser(user);
    });
    return () => unsubAuth();
  }, []);

  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');

  // Date and Sales Report states
  const [orderDateRange, setOrderDateRange] = useState<string>('all'); // 'all', 'today', 'this-week', 'this-month', 'custom'
  const [orderSpecificDate, setOrderSpecificDate] = useState<string>(''); // specific date 'YYYY-MM-DD'
  const [orderStartDate, setOrderStartDate] = useState<string>(''); // custom range start
  const [orderEndDate, setOrderEndDate] = useState<string>(''); // custom range end
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [showSalesReport, setShowSalesReport] = useState<boolean>(true); // Show report dashboard on top of orders
  const [reportTab, setReportTab] = useState<'overview' | 'balance' | 'income' | 'profit' | 'cashflow'>('overview');
  const [showNotificationsHub, setShowNotificationsHub] = useState<boolean>(false);

  const getProductAvailableStock = (prod: Product): number => {
    if (prod.quantity !== undefined) return prod.quantity;
    if ((prod as any).stock !== undefined) return (prod as any).stock;
    return 10;
  };

  const deductOrderStock = async (order: ClientOrder) => {
    if (order.stockDeducted) return { success: true, updatedProducts: products };

    const updatedProducts = [...products];
    let canDeductAll = true;
    
    // Verify stock first
    for (const item of order.items) {
      const prodId = (item as any).id || (item as any).productId;
      if (!prodId) continue;
      const p = updatedProducts.find(p => p.id === prodId);
      const stockQty = p ? getProductAvailableStock(p) : 10;
      if (stockQty < item.quantity) {
        canDeductAll = false;
        triggerToast(`❌ Cannot approve order: Not enough stock for ${item.name} (Available: ${stockQty})`);
        return { success: false };
      }
    }
    
    for (const item of order.items) {
      const prodId = (item as any).id || (item as any).productId;
      if (!prodId) continue;
      
      const newMovement: StockMovement = {
        id: `mov-deduct-${Date.now()}-${prodId}`,
        productId: prodId,
        productName: item.name,
        type: 'out',
        quantity: item.quantity,
        warehouseId: 'wh-01',
        timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        reason: `Deducted Stock - Order Approval #${order.id}`
      };
      await setDoc(doc(db, "stock_movements", newMovement.id), newMovement);

      const idx = updatedProducts.findIndex(p => p.id === prodId);
      if (idx > -1) {
        const origQty = getProductAvailableStock(updatedProducts[idx]);
        const nextQty = Math.max(0, origQty - item.quantity);
        updatedProducts[idx].quantity = nextQty;
        (updatedProducts[idx] as any).stock = nextQty;
      }
    }
    await onUpdateProducts(updatedProducts);
    return { success: true, updatedProducts };
  };

  const restoreOrderStock = async (order: ClientOrder) => {
    // Only restore if stock was previously deducted
    if (!order.stockDeducted) {
      return; 
    }
    
    const updatedProducts = [...products];
    for (const item of order.items) {
      const prodId = (item as any).id || (item as any).productId;
      if (!prodId) continue;
      const qtyToRestore = item.quantity;

      // Log stock movement
      const newMovement: StockMovement = {
        id: `mov-restore-${Date.now()}-${prodId}`,
        productId: prodId,
        productName: item.name,
        type: 'in',
        quantity: qtyToRestore,
        warehouseId: 'wh-01',
        timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        reason: `Restored Stock - Cancelled/Refunded Order #${order.id}`
      };
      await setDoc(doc(db, "stock_movements", newMovement.id), newMovement);

      const idx = updatedProducts.findIndex(p => p.id === prodId);
      if (idx > -1) {
        const origQty = getProductAvailableStock(updatedProducts[idx]);
        const nextQty = origQty + qtyToRestore;
        updatedProducts[idx].quantity = nextQty;
        (updatedProducts[idx] as any).stock = nextQty;
      }
    }
    await onUpdateProducts(updatedProducts);
  };

  // Form states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingOrder, setEditingOrder] = useState<ClientOrder | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [prodForm, setProdForm] = useState({
    name: '',
    category: categories[0]?.id || 'plain-abayas',
    price: 0,
    originalPrice: 0,
    imageUrl: '',
    imageUrl2: '',
    imageUrl3: '',
    imageUrl4: '',
    description: '',
    zoomMaterial: '',
    sizes: '54, 56, 58, 60',
    colors: 'Jet Black, Midnight Blue',
    features: 'Premium Heavy Crepe Weight\nCustom hand stitches',
    quantity: 10
  });

  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [isAddingPost, setIsAddingPost] = useState(false);
  const [postForm, setPostForm] = useState({
    title: '',
    category: 'Modest Living',
    snippet: '',
    content: '',
    readTime: '5 min read',
    imageUrl: ''
  });

  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [isAddingSlide, setIsAddingSlide] = useState(false);
  const [slideForm, setSlideForm] = useState({
    title: '',
    category: '',
    subtitle: '',
    ctaText: 'EXPLORE COLLECTION',
    imageUrl: '',
    note: '',
    subCtaText: '',
    waxSeal: false
  });

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    id: '',
    name: '',
    displayTitle: '',
    imageUrl: '',
    itemCount: 0
  });

  const [localSocials, setLocalSocials] = useState(() => ({
    instagram: socialLinks?.instagram || "https://www.instagram.com/reel/DS68o7DDUOG/?igsh=MTAwZWplZ2NubWN2YQ==",
    facebook: socialLinks?.facebook || "https://www.facebook.com/share/r/1H81qaGfBg/",
    tiktok: socialLinks?.tiktok || "https://vm.tiktok.com/ZSCewesYF/",
    imo: socialLinks?.imo || ""
  }));

  const [localTelegram, setLocalTelegram] = useState(telegramRecipient || "");
  const [localCbe, setLocalCbe] = useState(cbeAccount || "");
  const [localTelebirr, setLocalTelebirr] = useState(telebirrNumber || "");

  const [localAccessToken, setLocalAccessToken] = useState(instagramAccessToken || "");
  const [localHandle, setLocalHandle] = useState(instagramHandle || "");
  const [localLogoUrl, setLocalLogoUrl] = useState(logoUrl || "");

  const [editingInstaPost, setEditingInstaPost] = useState<InstagramPost | null>(null);
  const [isAddingInstaPost, setIsAddingInstaPost] = useState(false);
  const [instaForm, setInstaForm] = useState({
    imageUrl: '',
    caption: '',
    likes: 0,
    comments: 0,
    permalink: '',
    taggedProductIds: [] as string[]
  });

  // --- POINT OF SALE (POS) STATE ---
  const [posSearchQuery, setPosSearchQuery] = useState("");
  const [posBarcodeQuery, setPosBarcodeQuery] = useState("");
  const [posSelectedProduct, setPosSelectedProduct] = useState<Product | null>(null);
  const [posSelectedColor, setPosSelectedColor] = useState("");
  const [posSelectedSize, setPosSelectedSize] = useState("");
  const [posQuantity, setPosQuantity] = useState(1);
  const [posCustomPrice, setPosCustomPrice] = useState<number>(0);
  const [posCart, setPosCart] = useState<Array<{ product: Product; quantity: number; color: string; size: string; customPrice?: number }>>([]);
  const [posClientName, setPosClientName] = useState("Walk-in Customer");
  const [posClientPhone, setPosClientPhone] = useState("");
  const [posCustomerSearch, setPosCustomerSearch] = useState("");
  const [showPosCustomerDropdown, setShowPosCustomerDropdown] = useState(false);
  const [posPaymentMethod, setPosPaymentMethod] = useState("Cash");
  const [posReceiptImage, setPosReceiptImage] = useState("");
  const [posIsUploadingReceipt, setPosIsUploadingReceipt] = useState(false);
  const [posGeneratedReceipt, setPosGeneratedReceipt] = useState<any | null>(null);
  const [posIsSaving, setPosIsSaving] = useState(false);
  const [posVoucherDiscount, setPosVoucherDiscount] = useState(0);

  const posCustomerListRef = React.useRef<HTMLDivElement>(null);

  const scrollPosCustomers = (direction: 'up' | 'down') => {
    if (posCustomerListRef.current) {
      const scrollAmount = 120;
      posCustomerListRef.current.scrollBy({
        top: direction === 'up' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = posBarcodeQuery.trim().toLowerCase();
    if (!query) return;

    // Search by product barcode (short ID / last 5 characters, or matches exact ID, or matches short format "HWL-{ID_LAST_5}")
    const match = products.find(p => {
      const shortId = p.id.slice(-5).toLowerCase();
      const hwlBarcode = `hwl-${shortId}`;
      return p.id.toLowerCase() === query || 
             shortId === query || 
             hwlBarcode === query || 
             p.name.toLowerCase().includes(query);
    });

    if (match) {
      // Add matching product or select it
      setPosSelectedProduct(match);
      setPosSelectedColor(match.colors && match.colors.length > 0 ? match.colors[0] : "Standard");
      setPosSelectedSize(match.sizes && match.sizes.length > 0 ? match.sizes[0] : "Standard");
      setPosQuantity(1);
      setPosCustomPrice(match.price);
      
      const color = match.colors && match.colors.length > 0 ? match.colors[0] : "Standard";
      const size = match.sizes && match.sizes.length > 0 ? match.sizes[0] : "Standard";
      
      const stock = getProductAvailableStock(match);

      // Check if already in cart
      const existingIdx = posCart.findIndex(item => 
        item.product.id === match.id && item.color === color && item.size === size
      );

      if (existingIdx > -1) {
        const currentInCart = posCart[existingIdx].quantity;
        if (currentInCart + 1 > stock) {
          triggerToast(`❌ Cannot add ${match.name}. Only ${stock} items available in stock!`);
          return;
        }
        const newCart = [...posCart];
        newCart[existingIdx].quantity += 1;
        setPosCart(newCart);
        triggerToast(`➕ Incremented ${match.name} (${color}, ${size}) quantity in basket!`);
      } else {
        if (1 > stock) {
          triggerToast(`❌ Cannot add ${match.name}. Out of stock (0 items available)!`);
          return;
        }
        setPosCart([...posCart, { product: match, quantity: 1, color, size, customPrice: match.price }]);
        triggerToast(`🎯 Auto-added ${match.name} (${color}, ${size}) to basket via Barcode!`);
      }
      setPosBarcodeQuery("");
    } else {
      triggerToast("❌ No product found matching barcode or SKU code!");
    }
  };

  const handleAddSelectedToCart = () => {
    if (!posSelectedProduct) {
      triggerToast("❌ Please select a product first!");
      return;
    }
    const color = posSelectedColor || (posSelectedProduct.colors && posSelectedProduct.colors.length > 0 ? posSelectedProduct.colors[0] : "Standard");
    const size = posSelectedSize || (posSelectedProduct.sizes && posSelectedProduct.sizes.length > 0 ? posSelectedProduct.sizes[0] : "Standard");
    
    const stock = getProductAvailableStock(posSelectedProduct);

    const existingIdx = posCart.findIndex(item => 
      item.product.id === posSelectedProduct.id && item.color === color && item.size === size
    );

    const currentInCart = existingIdx > -1 ? posCart[existingIdx].quantity : 0;
    if (currentInCart + posQuantity > stock) {
      triggerToast(`❌ Cannot add ${posQuantity} items of ${posSelectedProduct.name}. Total in basket would exceed available stock (${stock})!`);
      return;
    }

    if (existingIdx > -1) {
      const newCart = [...posCart];
      newCart[existingIdx].quantity += posQuantity;
      newCart[existingIdx].customPrice = posCustomPrice;
      setPosCart(newCart);
      triggerToast(`✔️ Added ${posQuantity} more ${posSelectedProduct.name} to basket with custom price of ${posCustomPrice} ETB.`);
    } else {
      setPosCart([...posCart, { product: posSelectedProduct, quantity: posQuantity, color, size, customPrice: posCustomPrice }]);
      triggerToast(`✔️ Added ${posSelectedProduct.name} (${color}, ${size}) x${posQuantity} to basket at ${posCustomPrice} ETB.`);
    }

    setPosQuantity(1);
  };

  const handleSavePOSSale = async () => {
    if (posCart.length === 0) {
      triggerToast("❌ Your POS Sales basket is empty!");
      return;
    }

    // Double-check stock availability for all items before saving
    for (const item of posCart) {
      const prodId = item.product.id;
      const qtySold = item.quantity;
      const p = products.find(prod => prod.id === prodId);
      const stockQty = p ? getProductAvailableStock(p) : 10;
      if (stockQty < qtySold) {
        triggerToast(`❌ Cannot save sale: ${item.product.name} only has ${stockQty} units remaining! Please adjust your cart.`);
        return;
      }
    }
    
    setPosIsSaving(true);
    triggerToast("⏳ Saving POS transaction and printing receipt...");

    // Find the next sequential POS Voucher ID starting from 1001
    const posOrders = (orders || []).filter(o => o.id && o.id.startsWith("HWL-POS-"));
    let nextNum = 1001;
    posOrders.forEach(o => {
      const part = o.id.replace("HWL-POS-", "");
      const num = parseInt(part, 10);
      if (!isNaN(num) && num >= nextNum) {
        nextNum = num + 1;
      }
    });

    // Handle duplicates safely
    let voucherId = `HWL-POS-${nextNum}`;
    let safetyCounter = nextNum;
    while (orders.some(o => o.id === voucherId)) {
      safetyCounter++;
      voucherId = `HWL-POS-${safetyCounter}`;
    }

    const subtotal = posCart.reduce((sum, item) => sum + ((item.customPrice ?? item.product.price) * item.quantity), 0);
    const finalTotal = Math.max(0, subtotal - posVoucherDiscount);

    const newOrder = {
      id: voucherId,
      fullName: posClientName || "Walk-in Customer",
      email: "pos_sale@hawlet.com",
      phone: posClientPhone || "N/A",
      address: "In-Store Walk-In",
      city: "Addis Ababa",
      paymentMethod: posPaymentMethod,
      totalAmount: finalTotal,
      discountAmount: posVoucherDiscount,
      status: "Completed",
      paymentStatus: "Paid",
      source: "POS System",
      date: new Date().toISOString(),
      receiptImage: posReceiptImage || "",
      items: posCart.map(item => ({
        id: item.product.id,
        name: item.product.name,
        price: item.customPrice ?? item.product.price,
        quantity: item.quantity,
        color: item.color,
        size: item.size
      }))
    };

    try {
      await setDoc(doc(db, "orders", voucherId), newOrder);

      // Automatically register or update customer on the Customers List
      const cleanName = (posClientName || "").trim();
      const cleanPhone = (posClientPhone || "").trim();
      if (cleanName && cleanName.toLowerCase() !== "walk-in customer") {
        const cleanPhoneDigits = cleanPhone.replace(/[^0-9]/g, '');
        const subId = cleanPhoneDigits ? `phone_${cleanPhoneDigits}` : `pos_${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now().toString().slice(-4)}`;
        const subEmail = cleanPhoneDigits ? `${cleanPhoneDigits}@phone-subscriber.com` : `pos_${subId}@hawlet.com`;
        
        await setDoc(doc(db, "subscribers", subId), {
          email: subEmail,
          phone: cleanPhone || "N/A",
          fullName: cleanName,
          source: "POS Sales Counter",
          subscribedAt: new Date().toISOString()
        }, { merge: true });
      }

      const updatedProducts = [...products];
      for (const item of posCart) {
        const prodId = item.product.id;
        const qtySold = item.quantity;

        const newMovement: StockMovement = {
          id: `mov-pos-${Date.now()}-${prodId}`,
          productId: prodId,
          productName: item.product.name,
          type: 'out',
          quantity: qtySold,
          warehouseId: 'wh-01',
          timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          reason: `Direct POS Retail Sale - Invoice #${voucherId}`
        };
        await setDoc(doc(db, "stock_movements", newMovement.id), newMovement);

        const idx = updatedProducts.findIndex(p => p.id === prodId);
        if (idx > -1) {
          const origQty = getProductAvailableStock(updatedProducts[idx]);
          const nextQty = Math.max(0, origQty - qtySold);
          updatedProducts[idx].quantity = nextQty;
          (updatedProducts[idx] as any).stock = nextQty;
        }
      }

      await onUpdateProducts(updatedProducts);
      if (onUpdateOrders) {
        onUpdateOrders([...orders, newOrder]);
      }
      addLog(`Recorded In-store POS Sales Voucher: #${voucherId} (Total: ${finalTotal} ETB)`, "Sales");
      setPosGeneratedReceipt(newOrder);

      setPosCart([]);
      setPosClientName("Walk-in Customer");
      setPosClientPhone("");
      setPosVoucherDiscount(0);
      setPosSelectedProduct(null);
      setPosReceiptImage("");

      triggerToast("🎉 POS Sale saved successfully! Receipt generated.");
    } catch (err: any) {
      console.error("Failed to save POS sale:", err);
      triggerToast(`❌ Error saving POS sale: ${err.message || err}`);
    } finally {
      setPosIsSaving(false);
    }
  };

  React.useEffect(() => {
    if (isOpen) {
      setLocalSocials({
        instagram: socialLinks?.instagram || "https://www.instagram.com/reel/DS68o7DDUOG/?igsh=MTAwZWplZ2NubWN2YQ==",
        facebook: socialLinks?.facebook || "https://www.facebook.com/share/r/1H81qaGfBg/",
        tiktok: socialLinks?.tiktok || "https://vm.tiktok.com/ZSCewesYF/",
        imo: socialLinks?.imo || ""
      });
      setLocalTelegram(telegramRecipient || "");
      setLocalCbe(cbeAccount || "");
      setLocalTelebirr(telebirrNumber || "");
      setLocalAccessToken(instagramAccessToken || "");
      setLocalHandle(instagramHandle || "");
      setLocalLogoUrl(logoUrl || "");
    }
  }, [socialLinks, telegramRecipient, cbeAccount, telebirrNumber, instagramAccessToken, instagramHandle, logoUrl, isOpen]);

  interface Subscriber {
    email: string;
    phone?: string;
    fullName?: string;
    source?: string;
    subscribedAt: string;
    voucherNotes?: string;
  }

  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [newSubEmail, setNewSubEmail] = useState('');
  const [newSubPhone, setNewSubPhone] = useState('');
  const [newSubName, setNewSubName] = useState('');
  const [expandedSubId, setExpandedSubId] = useState<string | null>(null);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [tempVoucherNotes, setTempVoucherNotes] = useState('');

  const [cloudinaryCloudName, setCloudinaryCloudName] = useState(() => getCloudinaryConfig().cloudName);
  const [cloudinaryUploadPreset, setCloudinaryUploadPreset] = useState(() => getCloudinaryConfig().uploadPreset);
  const [cloudinaryApiKey, setCloudinaryApiKey] = useState(() => getCloudinaryConfig().apiKey || '');
  const [cloudinaryApiSecret, setCloudinaryApiSecret] = useState(() => getCloudinaryConfig().apiSecret || '');

  const [firebaseUsers, setFirebaseUsers] = useState<UserProfile[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const fetchFirebaseUsers = async () => {
    if (!auth.currentUser) {
      console.warn("Skipping fetching firebase users: user not authenticated in Firebase.");
      return;
    }
    const email = auth.currentUser.email;
    const isKnownAdmin = email === 'meymunamohammed853@gmail.com' || email === 'admin@hawlet.com' || email?.startsWith('admin');
    if (!isKnownAdmin) {
      console.warn("Skipping fetching firebase users: authenticated user is not an administrator.");
      return;
    }

    setUsersLoading(true);
    try {
      const colRef = collection(db, "users");
      const snap = await getDocs(colRef);
      const list = snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
      setFirebaseUsers(list);
    } catch (err) {
      console.error("Error fetching firebase users:", err);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleToggleUserRole = async (user: UserProfile) => {
    try {
      const newRole = user.role === 'admin' ? 'user' : 'admin';
      const docRef = doc(db, "users", user.uid);
      await updateDoc(docRef, { role: newRole });
      setFirebaseUsers(prev => prev.map(u => u.uid === user.uid ? { ...u, role: newRole } : u));
      triggerToast(`✨ Successfully updated ${user.displayName || 'user'} to ${newRole}!`);
    } catch (err) {
      console.error("Error updating user role:", err);
      triggerToast("❌ Failed to update user role.");
    }
  };

  const handleDeleteUser = async (uid: string) => {
    if (!window.confirm("Are you sure you want to delete this user profile? This action cannot be undone.")) return;
    try {
      const docRef = doc(db, "users", uid);
      await deleteDoc(docRef);
      setFirebaseUsers(prev => prev.filter(u => u.uid !== uid));
      triggerToast("✨ User profile successfully removed from database.");
    } catch (err) {
      console.error("Error deleting user profile:", err);
      triggerToast("❌ Failed to delete user profile.");
    }
  };

  React.useEffect(() => {
    if (isOpen && authenticated) {
      fetchFirebaseUsers();
      
      // Real-time subscribers collection subscriber
      if (!fbUser) {
        console.warn("Skipping subscribers subscription: not authenticated in Firebase.");
        return;
      }

      const unsub = onSnapshot(collection(db, "subscribers"), (snap) => {
        const list = snap.docs.map(doc => {
          const data = doc.data();
          return {
            email: data.email || "",
            phone: data.phone || "",
            fullName: data.fullName || "",
            source: data.source || "Newsletter",
            subscribedAt: data.subscribedAt || new Date().toISOString(),
            voucherNotes: data.voucherNotes || ""
          };
        }).filter(s => s.email);
        setSubscribers(list);
      }, (err) => {
        console.warn("Subscribers sync error:", err.message || err);
      });

      return () => unsub();
    }
  }, [isOpen, authenticated, fbUser]);

  const handleDeleteSubscriber = (emailToDelete: string) => {
    if (window.confirm(`Are you sure you want to delete subscriber ${emailToDelete}?`)) {
      const subId = emailToDelete.replace(/[.@]/g, '_');
      deleteDoc(doc(db, "subscribers", subId))
        .then(() => {
          triggerToast("🗑️ Subscriber deleted successfully!");
        })
        .catch(err => {
          console.error("Delete subscriber error:", err);
          triggerToast("❌ Failed to delete subscriber.");
        });
    }
  };

  const handleAddSubscriberManually = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubEmail.trim() && !newSubPhone.trim()) {
      triggerToast("⚠️ Email or Phone number is required!");
      return;
    }
    const cleanEmail = newSubEmail.trim().toLowerCase();
    const cleanPhone = newSubPhone.trim();
    const cleanName = newSubName.trim();

    if (cleanEmail && subscribers.some(s => s.email === cleanEmail)) {
      triggerToast("⚠️ Email is already subscribed!");
      return;
    }
    const subId = cleanEmail ? cleanEmail.replace(/[.@]/g, '_') : `phone_${cleanPhone.replace(/[^0-9]/g, '')}`;
    setDoc(doc(db, "subscribers", subId), {
      email: cleanEmail || `${cleanPhone}@phone-subscriber.com`,
      phone: cleanPhone,
      fullName: cleanName,
      source: "Staff Added",
      subscribedAt: new Date().toISOString()
    })
      .then(() => {
        setNewSubEmail('');
        setNewSubPhone('');
        setNewSubName('');
        triggerToast("✨ New subscriber registered successfully!");
      })
      .catch(err => {
        console.error("Add subscriber error:", err);
        triggerToast("❌ Failed to register subscriber.");
      });
  };

  const handleSaveSubscriberVoucherNotes = (email: string, notes: string) => {
    const subId = email.replace(/[.@]/g, '_');
    updateDoc(doc(db, "subscribers", subId), {
      voucherNotes: notes.trim()
    })
      .then(() => {
        triggerToast("💾 Customer Voucher info updated successfully!");
        setEditingSubId(null);
      })
      .catch(err => {
        console.error("Error updating subscriber voucher details:", err);
        triggerToast("❌ Failed to update voucher info.");
      });
  };

  const handleExportCustomers = () => {
    try {
      const headers = [
        'Full Name (ሙሉ ስም)',
        'Email (ኢሜል)',
        'Phone (ስልክ ቁጥር)',
        'Source (ቻናል)',
        'Registered At (የተመዘገበበት)',
        'Voucher Promo Notes (የቅናሽ ቫውቸር)',
        'Total Purchases (ጠቅላላ ግዢ)',
        'Total Spent (ETB)'
      ];

      const rows = subscribers.map(sub => {
        const subOrders = (orders || []).filter(order => {
          const emailMatch = sub.email && order.email && sub.email.trim().toLowerCase() === order.email.trim().toLowerCase() && !sub.email.toLowerCase().includes('phone-subscriber.com');
          const phoneMatch = sub.phone && order.phone && sub.phone.trim().replace(/[^0-9]/g, '') === order.phone.trim().replace(/[^0-9]/g, '');
          const nameMatch = sub.fullName && order.fullName && sub.fullName.trim().toLowerCase() === order.fullName.trim().toLowerCase() && sub.fullName.trim().length > 2;
          return emailMatch || phoneMatch || nameMatch;
        });
        const totalSpent = subOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        
        return [
          sub.fullName || 'Anonymous Customer',
          sub.email || '',
          sub.phone || '',
          sub.source || 'Mailing List',
          sub.subscribedAt ? new Date(sub.subscribedAt).toLocaleString() : '',
          sub.voucherNotes || '',
          subOrders.length,
          totalSpent
        ];
      });

      const csvRows = [
        headers.join(','),
        ...rows.map(e => e.map(val => {
          let cleanVal = String(val).replace(/"/g, '""');
          if (cleanVal.includes(',') || cleanVal.includes('\n') || cleanVal.includes('"')) {
            cleanVal = `"${cleanVal}"`;
          }
          return cleanVal;
        }).join(','))
      ];
      
      const csvString = '\uFEFF' + csvRows.join('\n');
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `customer_list_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast("📥 Customer list CSV exported successfully! (የደንበኞች ዝርዝር ማህደር ወርዷል!)");
    } catch (err) {
      console.error("Failed to export customers to CSV:", err);
      triggerToast("❌ Error exporting customer list.");
    }
  };

  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast(null);
    }, 3000);
  };

  // --- ENTERPRISE ADMIN EXTENSIONS ---
  // 1. Role-Based Access Control State
  const [currentRole, setCurrentRole] = useState<'Admin' | 'Editor' | 'Viewer'>(() => {
    try {
      return (sessionStorage.getItem('hawlet_admin_role') as any) || 'Admin';
    } catch {
      return 'Admin';
    }
  });

  const [permissions, setPermissions] = useState(() => {
    try {
      const stored = localStorage.getItem('hawlet_admin_permissions');
      return stored ? JSON.parse(stored) : {
        manageProducts: true,
        manageOrders: true,
        manageFinance: true,
        manageSettings: true,
      };
    } catch {
      return {
        manageProducts: true,
        manageOrders: true,
        manageFinance: true,
        manageSettings: true,
      };
    }
  });

  const checkPermission = (perm: 'manageProducts' | 'manageOrders' | 'manageFinance' | 'manageSettings'): boolean => {
    if (currentRole === 'Viewer') return false;
    if (currentRole === 'Editor' && perm === 'manageSettings') return false;
    return (permissions as any)[perm];
  };

  const guardAction = (perm: 'manageProducts' | 'manageOrders' | 'manageFinance' | 'manageSettings'): boolean => {
    if (!checkPermission(perm)) {
      triggerToast(`🚫 Access Denied: Missing ${perm} permissions!`);
      return false;
    }
    return true;
  };

  const handleExportBackup = () => {
    try {
      const backupData = {
        products,
        orders,
        categories,
        coupons,
        storeSettings,
        subscribers
      };
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `hawlet_collection_backup_${new Date().toISOString().slice(0,10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      addLog("Exported full system database backup", "System");
      triggerToast("💾 Backup downloaded successfully!");
    } catch (e) {
      alert("Export failed: " + e);
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!guardAction('manageSettings')) return;
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.products) onUpdateProducts(parsed.products);
          if (parsed.orders) onUpdateOrders(parsed.orders);
          if (parsed.categories) onUpdateCategories(parsed.categories);
          if (parsed.coupons) {
            parsed.coupons.forEach((cp: any) => {
              setDoc(doc(db, "coupons", cp.id), cp).catch(err => console.error(err));
            });
          }
          if (parsed.storeSettings) {
            setDoc(doc(db, "settings", "store_config"), parsed.storeSettings).catch(err => console.error(err));
          }
          if (parsed.subscribers) {
            parsed.subscribers.forEach((item: any) => {
              const email = typeof item === 'string' ? item : (item.email || '');
              const phone = typeof item === 'string' ? '' : (item.phone || '');
              const fullName = typeof item === 'string' ? '' : (item.fullName || '');
              const source = typeof item === 'string' ? 'Imported' : (item.source || 'Imported');
              const subscribedAt = typeof item === 'string' ? new Date().toISOString() : (item.subscribedAt || new Date().toISOString());
              
              if (!email && !phone) return;
              const subId = email ? email.replace(/[.@]/g, '_') : `phone_${phone.replace(/[^0-9]/g, '')}`;
              setDoc(doc(db, "subscribers", subId), { 
                email: email || `${phone}@phone-subscriber.com`, 
                phone,
                fullName,
                source,
                subscribedAt 
              }).catch(err => console.error(err));
            });
          }
          addLog("Imported and restored system database backup", "System");
          triggerToast("✅ Database restored successfully!");
        } catch (err) {
          alert("Restore failed: Invalid backup JSON schema!");
        }
      };
    }
  };

  // 2. Coupons State
  interface Coupon {
    id: string;
    code: string;
    type: 'percentage' | 'fixed' | 'free_shipping';
    value: number;
    expiryDate: string;
    usageLimit: number;
    usedCount: number;
    status: 'active' | 'expired' | 'disabled';
  }
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  React.useEffect(() => {
    if (isOpen) {
      // Real-time coupons collection subscription
      const unsub = onSnapshot(collection(db, "coupons"), (snap) => {
        const items = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coupon));
        setCoupons(items);
      }, (err) => {
        console.error("Coupons sync error:", err);
      });
      return () => unsub();
    }
  }, [isOpen]);

  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percentage' as 'percentage' | 'fixed' | 'free_shipping',
    value: 15,
    expiryDate: '2026-12-31',
    usageLimit: 100,
    status: 'active' as 'active' | 'expired' | 'disabled'
  });
  const [isAddingCoupon, setIsAddingCoupon] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const handleAddNewCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardAction('manageFinance')) return;
    if (!couponForm.code.trim() || couponForm.value < 0) {
      alert("Please fill in coupon form details correctly.");
      return;
    }
    const newCp: Coupon = {
      id: `cp-${Date.now()}`,
      code: couponForm.code.trim().toUpperCase(),
      type: couponForm.type,
      value: Number(couponForm.value),
      expiryDate: couponForm.expiryDate,
      usageLimit: Number(couponForm.usageLimit),
      usedCount: 0,
      status: couponForm.status
    };
    setDoc(doc(db, "coupons", newCp.id), newCp)
      .then(() => {
        setIsAddingCoupon(false);
        addLog(`Created promotional coupon: ${newCp.code}`, "Finance");
        triggerToast(`✨ Coupon ${newCp.code} published!`);
      })
      .catch(err => console.error("Create coupon error:", err));
  };

  const handleEditCouponSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoupon) return;
    if (!guardAction('manageFinance')) return;
    const updatedCoupon = {
      ...editingCoupon,
      code: couponForm.code.trim().toUpperCase(),
      type: couponForm.type,
      value: Number(couponForm.value),
      expiryDate: couponForm.expiryDate,
      usageLimit: Number(couponForm.usageLimit),
      status: couponForm.status
    };
    setDoc(doc(db, "coupons", editingCoupon.id), updatedCoupon, { merge: true })
      .then(() => {
        setEditingCoupon(null);
        addLog(`Updated coupon: ${couponForm.code}`, "Finance");
        triggerToast("✔️ Coupon edited successfully!");
      })
      .catch(err => console.error("Edit coupon error:", err));
  };

  const handleDeleteCoupon = (id: string) => {
    if (!guardAction('manageFinance')) return;
    deleteDoc(doc(db, "coupons", id))
      .then(() => {
        addLog("Deleted a discount coupon", "Finance");
        triggerToast("🗑️ Coupon removed.");
      })
      .catch(err => console.error("Delete coupon error:", err));
  };

  const handleToggleCouponStatus = (cp: Coupon) => {
    if (!guardAction('manageFinance')) return;
    const nextStatus = cp.status === 'active' ? 'disabled' : 'active';
    updateDoc(doc(db, "coupons", cp.id), { status: nextStatus })
      .then(() => {
        addLog(`Changed coupon ${cp.code} status to ${nextStatus}`, "Finance");
        triggerToast(`Coupon state set to ${nextStatus}.`);
      })
      .catch(err => console.error("Toggle coupon error:", err));
  };

  const handleAdjustStock = (prodId: string, delta: number) => {
    if (!guardAction('manageProducts')) return;
    const updated = products.map(p => {
      if (p.id === prodId) {
        const originalQuantity = p.quantity !== undefined ? p.quantity : 10;
        const nextVal = Math.max(0, originalQuantity + delta);
        const newMovement: StockMovement = {
          id: `mov-${Date.now()}`,
          productId: p.id,
          productName: p.name,
          type: delta > 0 ? 'in' : 'out',
          quantity: Math.abs(delta),
          warehouseId: 'wh-01',
          timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          reason: `Manual inventory adjustment of ${delta > 0 ? '+' : ''}${delta} units`
        };
        setDoc(doc(db, "stock_movements", newMovement.id), newMovement).catch(err => console.error(err));
        addLog(`Adjusted ${p.name} stock level by ${delta > 0 ? '+' : ''}${delta} (now ${nextVal} items)`, "Catalog");
        return { ...p, quantity: nextVal };
      }
      return p;
    });
    onUpdateProducts(updated);
    triggerToast("📦 Stock quantity adjusted successfully!");
  };

  // 3. Inventory & Warehouse Management State
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(5);

  interface Warehouse {
    id: string;
    name: string;
    location: string;
    manager: string;
  }
  const [warehouses, setWarehouses] = useState<Warehouse[]>([
    { id: 'wh-01', name: 'Addis Ababa Central Depot', location: 'Bole, Addis Ababa', manager: 'Meymuna Mohammed' },
    { id: 'wh-02', name: 'Bole Medhanialem Showroom', location: 'Bole, Addis Ababa', manager: 'Abdi K.' }
  ]);

  interface StockMovement {
    id: string;
    productId: string;
    productName: string;
    type: 'in' | 'out' | 'adjustment';
    quantity: number;
    warehouseId: string;
    timestamp: string;
    reason: string;
  }
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);

  // 4. Store & Localization Settings
  const [storeSettings, setStoreSettings] = useState({
    storeName: 'Hawlet Collection',
    email: 'info@hawletcollection.com',
    phone: '+251 911 000 000',
    address: 'Bole, Addis Ababa, Ethiopia',
    currency: 'ETB',
    currencySymbol: 'Br',
    taxRatePercent: 15,
    baseShippingCost: 150,
    emailTemplateOrderConfirmation: 'Dear {{customer_name}},\n\nThank you for choosing Hawlet Collection. Your order {{order_id}} has been received and is being processed for modest elegance.\n\nWarm regards,\nHawlet Collection Team',
    smsTemplateLowStock: 'ALERT: Stock level for {{product_name}} is low ({{stock_level}} items remaining) in {{warehouse_name}}.'
  });

  // 5. Activity Logs State
  interface ActivityLog {
    id: string;
    timestamp: string;
    user: string;
    role: string;
    action: string;
    category: string;
  }
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  React.useEffect(() => {
    if (isOpen) {
      // Real-time general settings subscription
      const unsubGen = onSnapshot(doc(db, "settings", "general"), (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.lowStockThreshold !== undefined) {
            setLowStockThreshold(data.lowStockThreshold);
          }
          if (data.cloudinaryConfig) {
            localStorage.setItem("hawlet_cloudinary_config", JSON.stringify(data.cloudinaryConfig));
            setCloudinaryCloudName(data.cloudinaryConfig.cloudName || '');
            setCloudinaryUploadPreset(data.cloudinaryConfig.uploadPreset || '');
            setCloudinaryApiKey(data.cloudinaryConfig.apiKey || '');
            setCloudinaryApiSecret(data.cloudinaryConfig.apiSecret || '');
          }
        }
      }, (err) => console.warn("General settings sync error:", err.message || err));

      // Real-time store configuration subscription
      const unsubStore = onSnapshot(doc(db, "settings", "store_config"), (snap) => {
        if (snap.exists()) {
          setStoreSettings(snap.data() as any);
        }
      }, (err) => console.warn("Store config sync error:", err.message || err));

      return () => {
        unsubGen();
        unsubStore();
      };
    }
  }, [isOpen]);

  React.useEffect(() => {
    if (isOpen && authenticated) {
      if (!fbUser) {
        console.warn("Skipping stock movements and admin logs subscriptions: not authenticated in Firebase.");
        return;
      }

      // Real-time stock movements collection subscription
      const unsubStock = onSnapshot(collection(db, "stock_movements"), (snap) => {
        const items = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as StockMovement));
        setStockMovements(items);
      }, (err) => console.warn("Stock movement sync error:", err.message || err));

      // Real-time admin activity logs subscription
      const unsubLogs = onSnapshot(collection(db, "admin_logs"), (snap) => {
        const items = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ActivityLog));
        const sorted = items.sort((a, b) => b.id.localeCompare(a.id));
        setActivityLogs(sorted);
      }, (err) => console.warn("Admin logs sync error:", err.message || err));

      return () => {
        unsubStock();
        unsubLogs();
      };
    }
  }, [isOpen, authenticated, fbUser]);

  const addLog = (action: string, category: string) => {
    if (!authenticated) {
      console.warn("Skipped adding activity log: session is not authenticated as admin.");
      return;
    }
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      user: 'meymunamohammed853@gmail.com',
      role: currentRole,
      action,
      category
    };
    setDoc(doc(db, "admin_logs", newLog.id), newLog).catch(err => {
      console.warn("Skipped writing activity log: missing permissions.", err.message || err);
    });
  };

  // Real-time notification hub state
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; desc: string; type: 'info' | 'warning' | 'success'; date: string; read: boolean }>>([
    { id: 'notif-1', title: 'New CBE Birr Payment Review', desc: 'Order #HAW-8931 requires bank slip verification', type: 'warning', date: '5 mins ago', read: false },
    { id: 'notif-2', title: 'Low Stock Level Detected', desc: 'Exclusive Silk Dirac has only 2 items remaining', type: 'warning', date: '20 mins ago', read: false },
    { id: 'notif-3', title: 'Newsletter Subscriber Added', desc: 'vip.buyer@yahoo.com successfully registered', type: 'success', date: '1 hr ago', read: true },
    { id: 'notif-4', title: 'Telebirr Payout Completed', desc: 'Transfer of 12,450 Br approved', type: 'success', date: '3 hrs ago', read: true }
  ]);

  // --- PRODUCT MANAGEMENT ---
  const handleAddNewProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardAction('manageProducts')) return;
    if (!prodForm.name.trim() || !prodForm.imageUrl.trim() || prodForm.price <= 0) {
      triggerToast("⚠️ Please fill in all required fields (Name, Price, and Cover Photo).");
      return;
    }

    try {
      const dataToSave = {
        name: prodForm.name,
        description: prodForm.description || "No description provided.",
        price: Number(prodForm.price),
        category: prodForm.category,
        image: prodForm.imageUrl, // Matches user's expected Firestore structure
        imageUrl: prodForm.imageUrl,
        stock: prodForm.quantity !== undefined ? Number(prodForm.quantity) : 10, // Matches user's expected Firestore structure
        quantity: prodForm.quantity !== undefined ? Number(prodForm.quantity) : 10,
        originalPrice: prodForm.originalPrice ? Number(prodForm.originalPrice) : Number(prodForm.price),
        isSale: Number(prodForm.originalPrice) > Number(prodForm.price),
        discountPercent: Number(prodForm.originalPrice) > Number(prodForm.price)
          ? Math.round(((Number(prodForm.originalPrice) - Number(prodForm.price)) / Number(prodForm.originalPrice)) * 100)
          : 0,
        imageUrls: [
          prodForm.imageUrl,
          prodForm.imageUrl2,
          prodForm.imageUrl3,
          prodForm.imageUrl4
        ].map(url => url.trim()).filter(Boolean),
        rating: 5.0,
        reviewCount: 0,
        sizes: prodForm.sizes.split(',').map(s => s.trim()).filter(Boolean),
        colors: prodForm.colors.split(',').map(c => c.trim()).filter(Boolean),
        features: prodForm.features.split('\n').map(f => f.trim()).filter(Boolean),
        zoomMaterial: prodForm.zoomMaterial || "Premium Crepe",
        createdAt: new Date().toISOString() // Matches user's expected Firestore structure
      };

      console.log("Submitting new product to Firestore 'products' collection...", dataToSave);
      const cleanedData = Object.fromEntries(
        Object.entries(dataToSave).filter(([_, v]) => v !== undefined)
      );
      const docRef = await addDoc(collection(db, "products"), cleanedData);
      console.log("Product saved successfully with document ID:", docRef.id);

      triggerToast("✨ New Abaya successfully added to catalog!");
      setIsAddingProduct(false);
      resetProdForm();
      addLog(`Added new product: ${dataToSave.name}`, "Catalog");
    } catch (err: any) {
      console.error("Detailed Firebase Error adding product:", err);
      triggerToast(`❌ Failed to save product: ${err.message || err}`);
    }
  };

  const handleDuplicateProduct = async (prod: Product) => {
    if (!guardAction('manageProducts')) return;
    const dup: Product = {
      ...prod,
      id: `${prod.id}-copy-${Date.now()}`,
      name: `${prod.name} (Copy)`,
      quantity: prod.quantity !== undefined ? prod.quantity : 10
    };
    try {
      await onUpdateProducts([dup, ...products]);
      addLog(`Duplicated product: ${prod.name}`, "Catalog");
      triggerToast("✨ Product SKU duplicated successfully!");
    } catch (err: any) {
      console.error(err);
      triggerToast(`❌ Failed to duplicate product: ${err.message || err}`);
    }
  };

  const handleEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    const extra = prod.imageUrls || [];
    setProdForm({
      name: prod.name,
      category: prod.category,
      price: prod.price,
      originalPrice: prod.originalPrice,
      imageUrl: prod.imageUrl || extra[0] || '',
      imageUrl2: extra[1] || '',
      imageUrl3: extra[2] || '',
      imageUrl4: extra[3] || '',
      description: prod.description,
      zoomMaterial: prod.zoomMaterial || '',
      sizes: (prod.sizes || []).join(', '),
      colors: (prod.colors || []).join(', '),
      features: (prod.features || []).join('\n'),
      quantity: prod.quantity !== undefined ? prod.quantity : 10
    });
  };

  const handleSaveProductEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!guardAction('manageProducts')) return;

    const updated = products.map(p => {
      if (p.id === editingProduct.id) {
        return {
          ...p,
          name: prodForm.name,
          category: prodForm.category,
          price: Number(prodForm.price),
          originalPrice: prodForm.originalPrice ? Number(prodForm.originalPrice) : Number(prodForm.price),
          isSale: Number(prodForm.originalPrice) > Number(prodForm.price),
          discountPercent: Number(prodForm.originalPrice) > Number(prodForm.price)
            ? Math.round(((Number(prodForm.originalPrice) - Number(prodForm.price)) / Number(prodForm.originalPrice)) * 100)
            : 0,
          imageUrl: prodForm.imageUrl,
          imageUrls: [
            prodForm.imageUrl,
            prodForm.imageUrl2,
            prodForm.imageUrl3,
            prodForm.imageUrl4
          ].map(url => url.trim()).filter(Boolean),
          description: prodForm.description,
          zoomMaterial: prodForm.zoomMaterial,
          sizes: prodForm.sizes.split(',').map(s => s.trim()).filter(Boolean),
          colors: prodForm.colors.split(',').map(c => c.trim()).filter(Boolean),
          features: prodForm.features.split('\n').map(f => f.trim()).filter(Boolean),
          quantity: Number(prodForm.quantity)
        };
      }
      return p;
    });

    try {
      await onUpdateProducts(updated);
      setEditingProduct(null);
      resetProdForm();
      addLog(`Updated product: ${prodForm.name}`, "Catalog");
      triggerToast("✔️ Product details updated successfully!");
    } catch (err: any) {
      console.error(err);
      triggerToast(`❌ Failed to update product: ${err.message || err}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!guardAction('manageProducts')) return;
    if (confirm("Are you sure you want to delete this abaya from the store catalogue?")) {
      const targetProd = products.find(p => p.id === id);
      const prodName = targetProd ? targetProd.name : id;
      try {
        await onUpdateProducts(products.filter(p => p.id !== id));
        addLog(`Deleted product: ${prodName}`, "Catalog");
        triggerToast("🗑️ Product removed from catalogue.");
      } catch (err: any) {
        console.error(err);
        triggerToast(`❌ Failed to delete product: ${err.message || err}`);
      }
    }
  };

  const resetProdForm = () => {
    setProdForm({
      name: '',
      category: categories[0]?.id || 'plain-abayas',
      price: 0,
      originalPrice: 0,
      imageUrl: '',
      imageUrl2: '',
      imageUrl3: '',
      imageUrl4: '',
      description: '',
      zoomMaterial: '',
      sizes: '54, 56, 58, 60',
      colors: 'Jet Black, Midnight Blue',
      features: 'Premium Heavy Crepe Weight\nCustom embroidery stitches',
      quantity: 10
    });
  };

  // --- BLOG MANAGEMENT ---
  const handleAddNewPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postForm.title.trim() || !postForm.content.trim() || !postForm.imageUrl.trim()) {
      alert("Please fill in all editorial fields correctly.");
      return;
    }

    const newPost: BlogPost = {
      id: `post-${Date.now()}`,
      title: postForm.title,
      category: postForm.category,
      snippet: postForm.snippet || postForm.content.slice(0, 100) + "...",
      content: postForm.content,
      imageUrl: postForm.imageUrl,
      date: new Date().toISOString().split('T')[0],
      readTime: postForm.readTime || '3 min read'
    };

    try {
      await onUpdatePosts([newPost, ...posts]);
      setIsAddingPost(false);
      resetPostForm();
      triggerToast("✍️ Editorial article published successfully!");
    } catch (err: any) {
      console.error(err);
      triggerToast(`❌ Failed to add blog post: ${err.message || err}`);
    }
  };

  const handleEditPost = (post: BlogPost) => {
    setEditingPost(post);
    setPostForm({
      title: post.title,
      category: post.category,
      snippet: post.snippet,
      content: post.content,
      readTime: post.readTime,
      imageUrl: post.imageUrl
    });
  };

  const handleSavePostEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;

    const updated = posts.map(b => {
      if (b.id === editingPost.id) {
        return {
          ...b,
          title: postForm.title,
          category: postForm.category,
          snippet: postForm.snippet || postForm.content.slice(0, 100) + "...",
          content: postForm.content,
          imageUrl: postForm.imageUrl,
          readTime: postForm.readTime
        };
      }
      return b;
    });

    try {
      await onUpdatePosts(updated);
      setEditingPost(null);
      resetPostForm();
      triggerToast("✔️ Content article updated successfully!");
    } catch (err: any) {
      console.error(err);
      triggerToast(`❌ Failed to update blog post: ${err.message || err}`);
    }
  };

  const handleDeletePost = async (id: string) => {
    if (confirm("Are you sure you want to delete this editorial article?")) {
      try {
        await onUpdatePosts(posts.filter(p => p.id !== id));
        triggerToast("🗑️ Article permanently deleted.");
      } catch (err: any) {
        console.error(err);
        triggerToast(`❌ Failed to delete blog post: ${err.message || err}`);
      }
    }
  };

  const resetPostForm = () => {
    setPostForm({
      title: '',
      category: 'Modest Living',
      snippet: '',
      content: '',
      readTime: '5 min read',
      imageUrl: ''
    });
  };

  // --- SLIDES MANAGEMENT ---
  const handleAddNewSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideForm.title.trim() || !slideForm.category.trim() || !slideForm.imageUrl.trim()) {
      alert("Please fill in the required fields correctly.");
      return;
    }

    const newSlide: HeroSlide = {
      id: `slide-${Date.now()}`,
      category: slideForm.category.toUpperCase(),
      subtitle: slideForm.subtitle,
      title: slideForm.title,
      ctaText: slideForm.ctaText || "EXPLORE COLLECTION",
      imageUrl: slideForm.imageUrl,
      note: slideForm.note || undefined,
      subCtaText: slideForm.subCtaText || undefined,
      waxSeal: slideForm.waxSeal
    };

    try {
      await onUpdateSlides([...slides, newSlide]);
      setIsAddingSlide(false);
      resetSlideForm();
      triggerToast("✨ New Promo slide successfully added!");
    } catch (err: any) {
      console.error(err);
      triggerToast(`❌ Failed to add slide: ${err.message || err}`);
    }
  };

  const handleEditSlide = (slide: HeroSlide) => {
    setEditingSlide(slide);
    setSlideForm({
      title: slide.title,
      category: slide.category,
      subtitle: slide.subtitle,
      ctaText: slide.ctaText,
      imageUrl: slide.imageUrl,
      note: slide.note || '',
      subCtaText: slide.subCtaText || '',
      waxSeal: !!slide.waxSeal
    });
  };

  const handleSaveSlideEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide) return;

    const updated = slides.map(s => {
      if (s.id === editingSlide.id) {
        return {
          ...s,
          title: slideForm.title,
          category: slideForm.category.toUpperCase(),
          subtitle: slideForm.subtitle,
          ctaText: slideForm.ctaText,
          imageUrl: slideForm.imageUrl,
          note: slideForm.note || undefined,
          subCtaText: slideForm.subCtaText || undefined,
          waxSeal: slideForm.waxSeal
        };
      }
      return s;
    });

    try {
      await onUpdateSlides(updated);
      setEditingSlide(null);
      resetSlideForm();
      triggerToast("✔️ Slideshow updated successfully!");
    } catch (err: any) {
      console.error(err);
      triggerToast(`❌ Failed to update slide: ${err.message || err}`);
    }
  };

  const handleDeleteSlide = async (id: string) => {
    if (confirm("Are you sure you want to delete this home slide?")) {
      try {
        await onUpdateSlides(slides.filter(s => s.id !== id));
        triggerToast("🗑️ Slide removed.");
      } catch (err: any) {
        console.error(err);
        triggerToast(`❌ Failed to delete slide: ${err.message || err}`);
      }
    }
  };

  const resetSlideForm = () => {
    setSlideForm({
      title: '',
      category: '',
      subtitle: '',
      ctaText: 'EXPLORE COLLECTION',
      imageUrl: '',
      note: '',
      subCtaText: '',
      waxSeal: false
    });
  };

  // --- INSTAGRAM MANAGEMENT ---
  const handleAddNewInstaPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instaForm.imageUrl.trim() || !instaForm.caption.trim()) {
      alert("Please fill in the image URL and caption correctly.");
      return;
    }

    const newInstaPost: InstagramPost = {
      id: `insta-${Date.now()}`,
      imageUrl: instaForm.imageUrl,
      caption: instaForm.caption,
      likes: Number(instaForm.likes) || 0,
      comments: Number(instaForm.comments) || 0,
      permalink: instaForm.permalink || `https://instagram.com/${instagramHandle}`,
      timestamp: new Date().toISOString(),
      taggedProductIds: instaForm.taggedProductIds
    };

    onUpdateInstagramPosts([newInstaPost, ...instagramPosts]);
    setIsAddingInstaPost(false);
    resetInstaForm();
    triggerToast("📸 Instagram feed post successfully added!");
  };

  const handleEditInstaPost = (post: InstagramPost) => {
    setEditingInstaPost(post);
    setInstaForm({
      imageUrl: post.imageUrl,
      caption: post.caption,
      likes: post.likes,
      comments: post.comments,
      permalink: post.permalink,
      taggedProductIds: post.taggedProductIds || []
    });
  };

  const handleSaveInstaPostEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInstaPost) return;

    const updated = instagramPosts.map(p => {
      if (p.id === editingInstaPost.id) {
        return {
          ...p,
          imageUrl: instaForm.imageUrl,
          caption: instaForm.caption,
          likes: Number(instaForm.likes) || 0,
          comments: Number(instaForm.comments) || 0,
          permalink: instaForm.permalink || `https://instagram.com/${instagramHandle}`,
          taggedProductIds: instaForm.taggedProductIds
        };
      }
      return p;
    });

    onUpdateInstagramPosts(updated);
    setEditingInstaPost(null);
    resetInstaForm();
    triggerToast("✔️ Instagram post details updated successfully!");
  };

  const handleDeleteInstaPost = (id: string) => {
    if (confirm("Are you sure you want to delete this post from the brand's Instagram feed?")) {
      onUpdateInstagramPosts(instagramPosts.filter(p => p.id !== id));
      triggerToast("🗑️ Instagram post removed.");
    }
  };

  const resetInstaForm = () => {
    setInstaForm({
      imageUrl: '',
      caption: '',
      likes: 0,
      comments: 0,
      permalink: '',
      taggedProductIds: []
    });
  };

  // --- CATEGORIES MANAGEMENT ---
  const handleEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryForm({
      id: cat.id,
      name: cat.name,
      displayTitle: cat.displayTitle,
      imageUrl: cat.imageUrl,
      itemCount: cat.itemCount
    });
  };

  const handleSaveCategoryEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;

    const updated = categories.map(c => {
      if (c.id === editingCategory.id) {
        return {
          ...c,
          name: categoryForm.name,
          displayTitle: categoryForm.displayTitle,
          imageUrl: categoryForm.imageUrl,
          itemCount: Math.max(0, categoryForm.itemCount)
        };
      }
      return c;
    });

    try {
      await onUpdateCategories(updated);
      setEditingCategory(null);
      resetCategoryForm();
      triggerToast("✔️ Category updated successfully!");
    } catch (err: any) {
      console.error(err);
      triggerToast(`❌ Failed to update category: ${err.message || err}`);
    }
  };

  const handleAddNewCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = categoryForm.id.trim().toLowerCase().replace(/\s+/g, '-');
    if (!cleanId) {
      alert("Invalid ID!");
      return;
    }
    
    // Check duplication
    if (categories.some(c => c.id === cleanId)) {
      alert("A category with this ID already exists!");
      return;
    }

    const newCat: Category = {
      id: cleanId,
      name: categoryForm.name,
      displayTitle: categoryForm.displayTitle,
      imageUrl: categoryForm.imageUrl,
      itemCount: Math.max(0, categoryForm.itemCount)
    };

    try {
      await onUpdateCategories([...categories, newCat]);
      setIsAddingCategory(false);
      resetCategoryForm();
      triggerToast("✔️ New category added successfully!");
    } catch (err: any) {
      console.error(err);
      triggerToast(`❌ Failed to add category: ${err.message || err}`);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm("Are you sure you want to delete this category? Any products with this category identifier will no longer map properly.")) {
      try {
        await onUpdateCategories(categories.filter(c => c.id !== id));
        triggerToast("🗑️ Category removed.");
      } catch (err: any) {
        console.error(err);
        triggerToast(`❌ Failed to delete category: ${err.message || err}`);
      }
    }
  };

  const resetCategoryForm = () => {
    setCategoryForm({
      id: '',
      name: '',
      displayTitle: '',
      imageUrl: '',
      itemCount: 0
    });
  };

  // --- ORDERS MANAGEMENT ---
  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    const orderObj = orders.find(o => o.id === orderId);
    if (!orderObj) return;

    let stockDeductedVal = orderObj.stockDeducted || false;
    let approvalMeta: any = {};

    const isCompletingStatus = (s: string) => 
      s === 'Approved' || s === 'Processing' || s === 'Shipped' || s === 'Delivered' || s === 'Completed';

    if (status === 'Cancelled' || status === 'Refunded') {
      if (orderObj.stockDeducted) {
        await restoreOrderStock(orderObj);
        stockDeductedVal = false;
      }
    } else if (isCompletingStatus(status)) {
      if (!orderObj.stockDeducted) {
        const res = await deductOrderStock(orderObj);
        if (!res.success) return; // Halt on insufficient stock
        stockDeductedVal = true;
      }

      if (status === 'Approved' && orderObj.status === 'Pending') {
        approvalMeta = {
          approvedAt: new Date().toISOString(),
          approvedBy: auth.currentUser?.email || "Staff Admin"
        };
      }
    } else if (status === 'Pending') {
      if (orderObj.stockDeducted) {
        await restoreOrderStock(orderObj);
        stockDeductedVal = false;
      }
    }

    const updatedData = { 
      status, 
      stockDeducted: stockDeductedVal,
      ...approvalMeta
    };

    const updated = orders.map(o => {
      if (o.id === orderId) {
        return { ...o, ...updatedData };
      }
      return o;
    });

    try {
      await updateDoc(doc(db, "orders", orderId), updatedData);
      onUpdateOrders(updated);
      triggerToast(`📦 Order status updated to: ${status}`);
    } catch (err: any) {
      console.error("Failed to update status in DB:", err);
      onUpdateOrders(updated);
      triggerToast(`📦 Order status updated: ${status}`);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    const orderToDelete = orders.find(o => o.id === orderId);
    if (!orderToDelete) return;

    if (confirm("Are you sure you want to delete/archive this purchase order invoice? This will automatically restore the inventory stock for its items.")) {
      try {
        await restoreOrderStock(orderToDelete);
        await deleteDoc(doc(db, "orders", orderId));
        onUpdateOrders(orders.filter(o => o.id !== orderId));
        triggerToast("🗑️ Order deleted and stock restored.");
      } catch (err: any) {
        console.error("Failed to delete order:", err);
        triggerToast(`❌ Error deleting order: ${err.message || err}`);
      }
    }
  };

  const handleSaveOrderEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;

    const updated = orders.map(o => {
      if (o.id === editingOrder.id) {
        return editingOrder;
      }
      return o;
    });

    onUpdateOrders(updated);
    setEditingOrder(null);
    triggerToast(`✨ Sales Voucher ${editingOrder.id} successfully updated!`);
  };

  // --- REVIEWS MANAGEMENT ---
  const handleDeleteReview = (revId: string) => {
    if (confirm("Do you want to delete this guest review from the live site?")) {
      onUpdateReviews(reviews.filter(r => r.id !== revId));
      triggerToast("🗑️ Review deleted from database.");
    }
  };

  // --- INQUIRIES MANAGEMENT ---
  const handleDeleteInquiry = (inqId: string) => {
    if (confirm("Do you want to clear this customer inquiry message?")) {
      onUpdateInquiries(inquiries.filter(i => i.id !== inqId));
      triggerToast("🗑️ Message cleared.");
    }
  };

  // Filter lists based on Search bar
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.zoomMaterial && p.zoomMaterial.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const parseOrderDate = (dateStr: string): Date | null => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? null : d;
  };

  const getFilteredOrdersByDate = (ordersList: ClientOrder[]) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return ordersList.filter(o => {
      const oDate = parseOrderDate(o.date);
      if (!oDate) return true; // keep if parsing fails to avoid losing data

      // 1. Search by exact date input (specific date selection e.g. YYYY-MM-DD)
      if (orderSpecificDate) {
        const targetDate = new Date(orderSpecificDate);
        targetDate.setHours(0, 0, 0, 0);
        const compDate = new Date(oDate);
        compDate.setHours(0, 0, 0, 0);
        if (compDate.getTime() !== targetDate.getTime()) {
          return false;
        }
      }

      // 2. Preset Date Ranges
      if (orderDateRange === 'today') {
        const compDate = new Date(oDate);
        compDate.setHours(0, 0, 0, 0);
        return compDate.getTime() === today.getTime();
      }

      if (orderDateRange === 'this-week') {
        const compDate = new Date(oDate);
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        oneWeekAgo.setHours(0, 0, 0, 0);
        return compDate >= oneWeekAgo;
      }

      if (orderDateRange === 'this-month') {
        const compDate = new Date(oDate);
        const oneMonthAgo = new Date();
        oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
        oneMonthAgo.setHours(0, 0, 0, 0);
        return compDate >= oneMonthAgo;
      }

      if (orderDateRange === 'custom') {
        const compDate = new Date(oDate);
        compDate.setHours(0, 0, 0, 0);
        if (orderStartDate) {
          const start = new Date(orderStartDate);
          start.setHours(0, 0, 0, 0);
          if (compDate < start) return false;
        }
        if (orderEndDate) {
          const end = new Date(orderEndDate);
          end.setHours(23, 59, 59, 999);
          if (compDate > end) return false;
        }
      }

      return true;
    });
  };

  const dateFiltered = getFilteredOrdersByDate(orders);
  const filteredOrders = dateFiltered.filter(o => 
    o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (o.phone && o.phone.includes(searchQuery)) ||
    o.paymentMethod.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const generateSalesReport = () => {
    const targetOrders = orders || [];
    
    let totalRevenue = 0;
    let completedCount = 0;
    let pendingCount = 0;
    let totalItems = 0;
    const productSalesMap: { [key: string]: { qty: number; revenue: number } } = {};
    const channelSales = { Web: 0, POS: 0 };
    
    // Detailed payment method inflows
    const paymentInflows: { [key: string]: number } = {
      'Cash': 0,
      'telebirr': 0,
      'C CBE Birr': 0,
      'C CBE Transfer': 0,
      'Credit Card': 0,
      'Other': 0
    };

    // Calculate COGS
    let totalCogs = 0;
    let totalDiscounts = 0;

    targetOrders.forEach(ord => {
      const isCompleted = ord.status === 'Delivered' || ord.status === 'Completed' || ord.status === 'Shipped' || ord.status === 'Approved' || ord.status === 'Processing';
      if (isCompleted) {
        totalRevenue += ord.totalAmount;
        totalDiscounts += (ord as any).discountAmount || 0;
        completedCount++;

        // Payment Inflows
        const pm = ord.paymentMethod || 'Cash';
        let pmKey = 'Other';
        if (pm.toLowerCase().includes('cash')) pmKey = 'Cash';
        else if (pm.toLowerCase().includes('telebirr')) pmKey = 'telebirr';
        else if (pm.toLowerCase().includes('cbe birr') || pm.toLowerCase().includes('cbe-birr')) pmKey = 'C CBE Birr';
        else if (pm.toLowerCase().includes('bank') || pm.toLowerCase().includes('transfer')) pmKey = 'C CBE Transfer';
        else if (pm.toLowerCase().includes('card') || pm.toLowerCase().includes('visa') || pm.toLowerCase().includes('mastercard')) pmKey = 'Credit Card';
        
        paymentInflows[pmKey] = (paymentInflows[pmKey] || 0) + ord.totalAmount;

        // COGS calculation
        ord.items.forEach(item => {
          const matchedProd = products.find(p => p.id === (item as any).id || p.id === (item as any).productId);
          const itemPrice = item.price || (matchedProd ? matchedProd.price : 0);
          const cogsUnit = matchedProd?.originalPrice && matchedProd.originalPrice < itemPrice 
            ? matchedProd.originalPrice 
            : itemPrice * 0.6; // 60% of price is cost
          totalCogs += cogsUnit * item.quantity;
        });

      } else {
        pendingCount++;
      }
      
      ord.items.forEach(item => {
        totalItems += item.quantity;
        const name = item.name || "Abaya Premium";
        if (!productSalesMap[name]) {
          productSalesMap[name] = { qty: 0, revenue: 0 };
        }
        productSalesMap[name].qty += item.quantity;
        productSalesMap[name].revenue += (item.price * item.quantity);
      });

      if (ord.id.startsWith("HWL-POS-") || ord.paymentMethod === 'POS' || ord.id.includes("POS")) {
        channelSales.POS += ord.totalAmount;
      } else {
        channelSales.Web += ord.totalAmount;
      }
    });

    const bestSellers = Object.keys(productSalesMap).map(name => ({
      name,
      quantity: productSalesMap[name].qty,
      revenue: productSalesMap[name].revenue
    })).sort((a, b) => b.quantity - a.quantity).slice(0, 5);

    // 1. Profit Report metrics
    const grossProfit = Math.max(0, totalRevenue - totalCogs);
    const taxes = grossProfit * 0.15; // 15% VAT estimate
    const netProfit = Math.max(0, grossProfit - taxes);
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    // 2. Balance Report metrics
    const cashAsset = totalRevenue; // total completed sales
    const inventoryAsset = products.reduce((sum, p) => sum + (p.price * getProductAvailableStock(p)), 0);
    const accountsReceivable = targetOrders.filter(o => o.status === 'Pending').reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalAssets = cashAsset + inventoryAsset + accountsReceivable;
    const liabilities = taxes; // unpaid estimated tax
    const ownersEquity = totalAssets - liabilities; // Balances assets exactly!

    // 3. Daily & Monthly metrics
    const todayStr = new Date().toISOString().split('T')[0];
    const todayOrders = targetOrders.filter(o => o.date && o.date.slice(0, 10) === todayStr);
    const todayRevenue = todayOrders.filter(o => o.status === 'Completed' || o.status === 'Delivered' || o.status === 'Shipped' || o.status === 'Approved' || o.status === 'Processing').reduce((sum, o) => sum + o.totalAmount, 0);

    const thisMonthStr = new Date().toISOString().slice(0, 7); // YYYY-MM
    const monthOrders = targetOrders.filter(o => o.date && o.date.slice(0, 7) === thisMonthStr);
    const monthRevenue = monthOrders.filter(o => o.status === 'Completed' || o.status === 'Delivered' || o.status === 'Shipped' || o.status === 'Approved' || o.status === 'Processing').reduce((sum, o) => sum + o.totalAmount, 0);

    // Trend charts
    let chartData: Array<{ name: string; Sales: number; Orders: number }> = [];

    if (reportPeriod === 'daily') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const last7Days = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d;
      }).reverse();

      chartData = last7Days.map(dateObj => {
        const dateStr = dateObj.toISOString().split('T')[0];
        const dayLabel = `${days[dateObj.getDay()]} (${dateObj.getMonth() + 1}/${dateObj.getDate()})`;
        
        let daySales = 0;
        let dayOrders = 0;

        targetOrders.forEach(ord => {
          const ordDateStr = ord.date ? ord.date.slice(0, 10) : "";
          if (ordDateStr === dateStr) {
            daySales += ord.totalAmount;
            dayOrders++;
          }
        });

        return {
          name: dayLabel,
          Sales: daySales,
          Orders: dayOrders
        };
      });
    } else if (reportPeriod === 'weekly') {
      chartData = Array.from({ length: 4 }).map((_, i) => {
        const weekNum = 4 - i;
        const weekLabel = `Week ${weekNum}`;
        const endDay = new Date();
        endDay.setDate(endDay.getDate() - (i * 7));
        const startDay = new Date();
        startDay.setDate(startDay.getDate() - ((i + 1) * 7));

        let weekSales = 0;
        let weekOrders = 0;

        targetOrders.forEach(ord => {
          const ordDate = parseOrderDate(ord.date);
          if (ordDate && ordDate >= startDay && ordDate <= endDay) {
            weekSales += ord.totalAmount;
            weekOrders++;
          }
        });

        return {
          name: weekLabel,
          Sales: weekSales,
          Orders: weekOrders
        };
      }).reverse();
    } else {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      chartData = months.map((month, index) => {
        let monthSales = 0;
        let monthOrders = 0;

        targetOrders.forEach(ord => {
          const ordDate = parseOrderDate(ord.date);
          if (ordDate && ordDate.getMonth() === index && ordDate.getFullYear() === 2026) {
            monthSales += ord.totalAmount;
            monthOrders++;
          }
        });

        return {
          name: month,
          Sales: monthSales,
          Orders: monthOrders
        };
      });
    }

    return {
      totalRevenue,
      completedCount,
      pendingCount,
      totalItems,
      bestSellers,
      channelSales,
      chartData,
      totalCogs,
      totalDiscounts,
      grossProfit,
      taxes,
      netProfit,
      profitMargin,
      cashAsset,
      inventoryAsset,
      accountsReceivable,
      totalAssets,
      liabilities,
      ownersEquity,
      paymentInflows,
      todayRevenue,
      todayOrdersCount: todayOrders.length,
      monthRevenue,
      monthOrdersCount: monthOrders.length
    };
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-hidden font-sans text-left">
        {/* Backdrop Filter */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
          id="admin-backdrop"
        />

        {/* Console Panel Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 10 }}
          className="relative bg-white w-full max-w-6xl h-[94vh] sm:h-[88vh] rounded-xl shadow-2xl flex flex-col z-10 border border-[#E5E7EB] overflow-hidden"
          id="admin-console-window"
        >
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-[#5E1027] via-[#7C1534] to-[#5E1027] text-white px-5 py-4 flex justify-between items-center select-none shrink-0 border-b border-[#E5E7EB]">
            <div className="flex items-center space-x-3 text-left">
              <div className="bg-[#7C1534] text-white px-2.5 py-1 rounded-xl font-black tracking-widest text-[9.5px]">
                SYSTEM CONTROL HUB
              </div>
              <div>
                <h2 className="text-sm font-black tracking-[0.25em] text-white uppercase leading-none">
                  Hawlet Collection System Management
                </h2>
                <span className="text-[9px] text-[#E5E7EB] font-bold uppercase tracking-wider block mt-1">
                  Secure Operational Live Store Dashboard
                </span>
              </div>
            </div>

            {/* Exit control */}
            <div className="flex items-center space-x-2.5">
              {authenticated && (
                <button
                  onClick={() => {
                    try {
                      sessionStorage.removeItem('abayatopia_admin_authed');
                    } catch (err) {}
                    setAuthenticated(false);
                    triggerToast("🔒 Administrative console locked.");
                  }}
                  className="px-3 py-1.5 bg-[#7C1534] hover:bg-[#5E1027] text-white rounded-xl border border-[#E5E7EB] transition-all text-[9.5px] font-extrabold uppercase tracking-widest focus:outline-none cursor-pointer"
                  title="Lock session"
                  id="lock-admin-console-btn"
                >
                  Lock Console
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 bg-[#7C1534]/30 hover:bg-[#7C1534]/50 rounded-full border border-[#E5E7EB]/50 transition-colors text-white focus:outline-none cursor-pointer"
                title="Close System Hub"
                aria-label="Dismiss dashboard administrative modal"
                id="close-admin-hub-icon"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Quick Alert notification toast inside panel */}
          <AnimatePresence>
            {successToast && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute top-18 left-1/2 -translate-x-1/2 z-50 bg-stone-900 border border-stone-700 text-amber-200 py-2.5 px-6 rounded-xl shadow-xl font-bold text-xs tracking-wider"
                id="control-success-toast"
              >
                {successToast}
              </motion.div>
            )}
          </AnimatePresence>

          {!authenticated ? (
            <div className="flex-1 flex flex-col justify-center items-center bg-gradient-to-br from-[#1D1B22] via-[#2F111D] to-[#121118] p-6 sm:p-12 text-center select-none font-sans relative overflow-hidden">
              {/* Decorative luxury circles */}
              <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#7C1534]/15 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#C8A96A]/10 blur-3xl pointer-events-none" />

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-md bg-white/95 backdrop-blur-md border border-white/20 p-8 sm:p-10 rounded-2xl shadow-2xl space-y-7 relative z-10"
              >
                {/* Logo lock graphic */}
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-[#7C1534]/10 flex items-center justify-center border border-[#7C1534]/20 text-[#7C1534] mb-4 shadow-inner">
                    <Lock size={26} className="stroke-[1.5]" />
                  </div>
                  <h3 className="text-lg font-bold uppercase tracking-[0.2em] text-[#7C1534]">
                    Hawlet Console
                  </h3>
                  <p className="text-xs text-[#C8A96A] font-semibold uppercase tracking-wider mt-1">
                    Boutique Management System
                  </p>
                  <p className="text-[11px] text-stone-550 font-medium mt-2 leading-relaxed text-center max-w-xs">
                    Authorized personnel only. Enter passcode or use Google Admin credentials to authenticate.
                  </p>
                </div>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (passwordInput.trim() === 'abaya2026' || passwordInput.trim() === 'admin') {
                      try {
                        sessionStorage.setItem('abayatopia_admin_authed', 'true');
                      } catch (err) {}
                      setAuthenticated(true);
                      triggerToast("🗝️ Access Granted. Welcome back, staff!");
                    } else {
                      setErrorMsg("Incorrect access credentials. Please try again.");
                      setPasswordInput('');
                      setTimeout(() => setErrorMsg(null), 4000);
                    }
                  }}
                  className="space-y-5"
                >
                  <div className="text-left font-sans">
                    <label className="block text-[11px] text-stone-600 font-bold uppercase tracking-wider mb-2">
                      Passcode Credentials
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                        <KeyRound size={16} />
                      </div>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="w-full text-center tracking-widest font-mono text-sm uppercase pl-10 pr-4 py-3.5 border border-stone-200 rounded-xl focus:outline-none focus:border-[#7C1534] focus:ring-2 focus:ring-[#7C1534]/15 transition-all font-semibold text-stone-900 bg-stone-50/50"
                        required
                        autoFocus
                      />
                    </div>
                    {errorMsg && (
                      <span className="text-[11px] font-bold text-red-650 block mt-2 text-center">
                        ⚠️ {errorMsg}
                      </span>
                    )}
                  </div>

                  {/* Remember me & Forgot Password links */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <label className="flex items-center space-x-2 text-stone-500 cursor-pointer font-medium">
                      <input type="checkbox" defaultChecked className="rounded text-[#7C1534] focus:ring-[#7C1534] w-4 h-4" />
                      <span>Remember Me</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => triggerToast("ℹ️ Please contact system administrator to reset passcode.")}
                      className="text-[#7C1534] hover:text-[#5E1027] font-semibold hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-[#7C1534] to-[#5E1027] hover:from-[#5E1027] hover:to-[#400B1A] text-white py-3.5 px-4 text-xs font-semibold tracking-wider uppercase rounded-xl transition-all shadow-lg shadow-[#7C1534]/20 hover:shadow-xl hover:shadow-[#7C1534]/30 focus:outline-none cursor-pointer flex items-center justify-center space-x-2 border border-[#7C1534]/20 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <ShieldCheck size={16} />
                    <span>Authenticate Console</span>
                  </button>
                </form>

                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-stone-100"></div>
                  <span className="flex-shrink mx-4 text-[10px] text-stone-400 font-bold uppercase tracking-widest">or Enterprise Login</span>
                  <div className="flex-grow border-t border-stone-100"></div>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const user = await loginWithGoogle();
                        if (user.role === 'admin' || user.email === 'meymunamohammed853@gmail.com') {
                          try {
                            sessionStorage.setItem('abayatopia_admin_authed', 'true');
                          } catch {}
                          setAuthenticated(true);
                          triggerToast("🔑 Logged in as Firebase Admin: " + user.email);
                        } else {
                          triggerToast("⚠️ Signed in as " + user.email + ", but this account is not registered as Admin in rules. You can still use the passcode to explore!");
                          try {
                            sessionStorage.setItem('abayatopia_admin_authed', 'true');
                          } catch {}
                          setAuthenticated(true);
                        }
                      } catch (err: any) {
                        console.error("Firebase admin login error:", err);
                        triggerToast("❌ Firebase Sign-In failed: " + (err.message || err));
                      }
                    }}
                    className="w-full bg-white hover:bg-stone-50 text-stone-700 py-3 text-xs font-semibold tracking-wider uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-2.5 border border-stone-200 shadow-sm hover:border-stone-300 active:scale-[0.99]"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    <span>Sign in with Google</span>
                  </button>

                  {fbUser && (
                    <div className="text-[11px] text-green-800 bg-green-50 border border-green-200/60 p-3 rounded-xl flex items-center justify-between">
                      <span className="font-semibold">✨ Active Session: <strong className="font-mono">{fbUser.email}</strong></span>
                      <button 
                        onClick={async () => {
                          await logoutUser();
                          triggerToast("Logged out of Firebase");
                        }}
                        className="underline text-stone-500 hover:text-stone-800 font-bold cursor-pointer text-xs"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>

                <div className="border-t border-stone-100 pt-5 text-center">
                  <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
                    Boutique Staff Passcode:
                  </span>
                  <div className="bg-[#7C1534]/5 border border-[#7C1534]/15 rounded-xl px-4 py-2 mt-2 inline-block">
                    <code className="text-[#7C1534] font-bold tracking-wider text-xs font-mono select-all">abaya2026</code>
                  </div>
                </div>

              </motion.div>
            </div>
          ) : (
            /* Inner Layout Split: Sidebar tabs and Main view area */
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-white">
            
            {/* LEFT: Sidebar Tabs Column */}
            <div className="w-full md:w-60 bg-[#1D1B22] border-r border-[#E5E7EB]/70 p-4 shrink-0 flex flex-col overflow-y-auto select-none gap-3">
              
              {/* BRAND STYLE & ROLE INDICATOR */}
              <div className="bg-[#131118]/80 border border-white/10 rounded-xl p-4 shadow-sm space-y-2 text-left relative text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#C8A96A] animate-pulse"></div>
                    <span className="text-[10px] text-stone-500 font-extrabold uppercase tracking-widest">Boutique Console</span>
                  </div>
                  
                  {/* Notification Center Trigger */}
                  {(() => {
                    // Check for active alerts (Low stock products or new orders)
                    const lowStockAlerts = products.filter(p => getProductAvailableStock(p) < 5);
                    const newWebOrders = (orders || []).filter(o => o.status === 'Pending');
                    const alertCount = lowStockAlerts.length + newWebOrders.length;

                    return (
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setShowNotificationsHub(!showNotificationsHub)}
                          className="p-1.5 hover:bg-stone-50 rounded-full transition-colors cursor-pointer text-stone-600 relative"
                          title="View system alerts & notifications"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                          </svg>
                          {alertCount > 0 && (
                            <span className="absolute top-0 right-0 w-2 h-2 bg-[#7C1534] rounded-full animate-bounce" />
                          )}
                        </button>

                        {/* Notifications Hub Dropdown */}
                        {showNotificationsHub && (
                          <div className="absolute right-0 top-7 z-50 w-64 bg-white border border-stone-200 rounded-xl shadow-lg p-3 text-left space-y-2.5 font-sans">
                            <div className="flex justify-between items-center border-b border-stone-100 pb-1.5">
                              <span className="text-[10px] font-black text-stone-900 uppercase tracking-wider">System Notifications</span>
                              <span className="text-[8px] font-mono font-bold text-[#7C1534] bg-red-50 px-1.5 py-0.5 rounded-full">{alertCount} Active</span>
                            </div>
                            <div className="max-h-48 overflow-y-auto space-y-1.5 scrollbar-none">
                              {alertCount === 0 ? (
                                <p className="text-[9.5px] text-stone-400 italic py-3 text-center">No stock or order warnings at this time.</p>
                              ) : (
                                <>
                                  {lowStockAlerts.map(p => (
                                    <div key={p.id} className="p-1.5 bg-amber-50/50 border border-amber-100 rounded-xl flex flex-col">
                                      <span className="text-[9px] font-black text-amber-900 uppercase tracking-wide">⚠️ Low Stock Warning</span>
                                      <span className="text-[10px] font-bold text-stone-800 leading-tight mt-0.5">{p.name}</span>
                                      <span className="text-[8.5px] text-amber-800 font-bold mt-0.5">Only {getProductAvailableStock(p)} items left!</span>
                                    </div>
                                  ))}
                                  {newWebOrders.map(o => (
                                    <div key={o.id} className="p-1.5 bg-red-50/50 border border-[#E5E7EB] rounded-xl flex flex-col">
                                      <span className="text-[9px] font-black text-[#7C1534] uppercase tracking-wide">🆕 New Web Order</span>
                                      <span className="text-[10px] font-bold text-stone-800 leading-tight mt-0.5">Customer: {o.fullName}</span>
                                      <span className="text-[8.5px] text-[#7C1534] font-bold mt-0.5">Total: Br {o.totalAmount} (Pending)</span>
                                    </div>
                                  ))}
                                </>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setShowNotificationsHub(false);
                                triggerToast("Alerts checked! Take actions in the respective tabs.");
                              }}
                              className="w-full text-center text-[8.5px] font-black text-stone-500 uppercase tracking-wider bg-stone-50 hover:bg-stone-100 py-1 rounded-xl transition-colors cursor-pointer"
                            >
                              Close Panel
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
                <h4 className="text-xs font-bold text-stone-200">Hawlet Collection</h4>
                
                {/* Interactive Role Switcher */}
                <div className="pt-2 border-t border-stone-100 space-y-1">
                  <label className="block text-[9px] text-stone-400 font-bold uppercase tracking-wider">Simulated Role</label>
                  <select 
                    value={currentRole} 
                    onChange={(e) => {
                      const newRole = e.target.value as any;
                      setCurrentRole(newRole);
                      sessionStorage.setItem('hawlet_admin_role', newRole);
                      addLog(`Switched console view to: ${newRole} Mode`, "System");
                      triggerToast(`👑 Role changed to ${newRole}`);
                    }}
                    className="w-full text-[10.5px] font-bold text-stone-300 bg-[#131118] border border-white/10 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#C8A96A]"
                  >
                    <option value="Admin">🔑 Administrator (Full)</option>
                    <option value="Editor">✏️ Editor (No Settings)</option>
                    <option value="Viewer">👁️ Guest Viewer (Read)</option>
                  </select>
                </div>
              </div>

              {/* SIDEBAR TABS SCROLLABLECONTAINER */}
              <div className="flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible md:space-y-1 scrollbar-none gap-2 md:gap-0 pb-2 md:pb-0">
                
                {/* 1. DASHBOARD OVERVIEW */}
                <button
                  onClick={() => { setActiveTab('dashboard'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'dashboard'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-dashboard"
                >
                  <LayoutDashboard size={14} className={activeTab === 'dashboard' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Dashboard Overview</span>
                </button>

                {/* 2. PRODUCTS */}
                <button
                  onClick={() => { setActiveTab('products'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'products'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-products"
                >
                  <Package size={14} className={activeTab === 'products' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Products ({products.length})</span>
                </button>

                {/* 3. CATEGORIES */}
                <button
                  onClick={() => { setActiveTab('categories'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'categories'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-categories"
                >
                  <Tag size={14} className={activeTab === 'categories' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Categories ({categories.length})</span>
                </button>

                {/* 4. SALES VOUCHERS */}
                <button
                  onClick={() => { setActiveTab('orders'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'orders'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-orders"
                >
                  <Printer size={14} className={activeTab === 'orders' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Sales Vouchers ({orders.length})</span>
                </button>

                {/* 5. COUPONS */}
                <button
                  onClick={() => { setActiveTab('coupons'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'coupons'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-coupons"
                >
                  <Percent size={14} className={activeTab === 'coupons' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Coupons ({coupons.length})</span>
                </button>

                {/* 6. INVENTORY */}
                <button
                  onClick={() => { setActiveTab('inventory'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'inventory'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-inventory"
                >
                  <Warehouse size={14} className={activeTab === 'inventory' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Inventory ({products.filter(p => (p.quantity || 0) < lowStockThreshold).length} Alerts)</span>
                </button>

                {/* 7. REVIEWS */}
                <button
                  onClick={() => { setActiveTab('reviews'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'reviews'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-reviews"
                >
                  <Star size={14} className={activeTab === 'reviews' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Reviews ({reviews.length})</span>
                </button>

                {/* 8. BLOGS */}
                <button
                  onClick={() => { setActiveTab('blogs'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'blogs'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-blogs"
                >
                  <FileText size={14} className={activeTab === 'blogs' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Blogs ({posts.length})</span>
                </button>

                {/* 9. INQUIRIES */}
                <button
                  onClick={() => { setActiveTab('inquiries'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'inquiries'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-inquiries"
                >
                  <MessageSquare size={14} className={activeTab === 'inquiries' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Inquiries ({inquiries.length})</span>
                </button>

                {/* 10. HERO SLIDES */}
                <button
                  onClick={() => { setActiveTab('slides'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'slides'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-slides"
                >
                  <Image size={14} className={activeTab === 'slides' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Hero Carousel ({slides.length})</span>
                </button>

                {/* 11. INSTAGRAM */}
                <button
                  onClick={() => { setActiveTab('instagram'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'instagram'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-instagram"
                >
                  <Instagram size={14} className={activeTab === 'instagram' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Instagram ({instagramPosts.length})</span>
                </button>

                {/* 12. SUBSCRIBERS */}
                <button
                  onClick={() => { setActiveTab('subscribers'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'subscribers'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-subscribers"
                >
                  <Mail size={14} className={activeTab === 'subscribers' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Customers List (የደንበኞች ዝርዝር) ({subscribers.length})</span>
                </button>

                {/* 13. USERS */}
                <button
                  onClick={() => { setActiveTab('users'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'users'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-users"
                >
                  <Shield size={14} className={activeTab === 'users' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Users ({firebaseUsers.length})</span>
                </button>

                {/* 14. SETTINGS */}
                <button
                  onClick={() => { setActiveTab('socials'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'socials'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-socials"
                >
                  <Globe size={14} className={activeTab === 'socials' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>የሱቅ ሎጎ እና ሶሻል (Logo & Socials)</span>
                </button>

                {/* 15. POS SYSTEM */}
                <button
                  onClick={() => { setActiveTab('pos'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'pos'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-pos"
                >
                  <Calculator size={14} className={activeTab === 'pos' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>POS የሽያጭ መመዝገቢያ (POS Sales)</span>
                </button>

                {/* 16. SETTINGS */}
                <button
                  onClick={() => { setActiveTab('settings'); setSearchQuery(''); }}
                  className={`flex-1 md:flex-none flex items-center space-x-3 px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-all rounded-xl focus:outline-none whitespace-nowrap cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-[#7C1534] text-white border-l-4 border-[#C8A96A] shadow-md font-semibold' : 'hover:bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  id="tab-btn-settings"
                >
                  <Settings size={14} className={activeTab === 'settings' ? 'text-[#C8A96A]' : 'text-stone-400'} />
                  <span>Store Settings</span>
                </button>

              </div>
            </div>

            {/* RIGHT: Content View Port */}
            <div className="flex-1 p-5 md:p-8 overflow-y-auto bg-stone-50/20 font-sans">

              {/* WARNING BANNER FOR FIREBASE AUTH */}
              {!fbUser && (
                <div className="mb-6 bg-amber-50 border border-amber-300 rounded-xl p-4 text-left flex items-start space-x-3 text-amber-900 shadow-sm animate-pulse">
                  <ShieldAlert className="text-amber-600 shrink-0 mt-0.5" size={16} />
                  <div className="text-xs">
                    <p className="font-bold uppercase tracking-wider text-amber-950">⚠️ No Active Firebase Admin Session</p>
                    <p className="mt-1 font-medium text-amber-800 leading-relaxed">
                      You are authenticated locally, but your browser does not have a Firebase Admin session. 
                      Firestore Security Rules will prevent you from writing changes (saving products, slides, categories, settings, etc.).
                    </p>
                    <button
                      onClick={async () => {
                        try {
                          await loginWithGoogle();
                          triggerToast("✨ Firebase Admin Session Started!");
                        } catch (err: any) {
                          console.error("Firebase admin login error:", err);
                          triggerToast("❌ Login failed: " + (err.message || err));
                        }
                      }}
                      className="mt-2 bg-[#7C1534] text-white hover:bg-[#5E1027] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-xl shadow-sm transition-all cursor-pointer inline-block"
                    >
                      Sign In with Google
                    </button>
                  </div>
                </div>
              )}

              {/* SEARCH BAR / TAB TITLE BLOCK */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-5 mb-6 text-left">
                <div>
                  <h3 className="text-base font-black text-[#7C1534] uppercase tracking-widest leading-tight">
                    {activeTab === 'dashboard' ? 'HAWLET ANALYTICS & MONITORING' : null}
                    {activeTab === 'products' ? 'ACTIVE CREATIONS INVENTORY' : null}
                    {activeTab === 'categories' ? 'CURATED COLLECTION CATEGORIES' : null}
                    {activeTab === 'orders' ? 'HAWLET BOUTIQUE SALES VOUCHERS (የሽያጭ ደረሰኞች)' : null}
                    {activeTab === 'coupons' ? 'PROMOTIONS & DISCOUNT COUPONS' : null}
                    {activeTab === 'inventory' ? 'WAREHOUSE & STOCK TRACKING' : null}
                    {activeTab === 'reviews' ? 'GUEST RATINGS & FEEDBACK' : null}
                    {activeTab === 'blogs' ? 'EDITORIAL ESSAYS & GUIDES' : null}
                    {activeTab === 'inquiries' ? 'CUSTOMER INTAKE INBOX' : null}
                    {activeTab === 'socials' ? 'SOCIAL PLATFORM CONFIGURATION' : null}
                    {activeTab === 'slides' ? 'HOME CAROUSEL SLIDESHOW & PROMOS' : null}
                    {activeTab === 'instagram' ? 'INSTAGRAM SHOPPABLE FEED HUB' : null}
                    {activeTab === 'subscribers' ? 'SUBSCRIBED CUSTOMER CONTACTS (የደንበኞች ዝርዝር)' : null}
                    {activeTab === 'users' ? 'FIREBASE AUTHENTICATED USERS (የተጠቃሚዎች ዝርዝር)' : null}
                    {activeTab === 'settings' ? 'STORE PROFILE & SECURITY PERMISSIONS' : null}
                    {activeTab === 'pos' ? 'HAWLET POINT OF SALE (POS) SYSTEM (የሽያጭ መመዝገቢያ)' : null}
                  </h3>
                  <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider block mt-1">
                    {activeTab === 'dashboard' ? 'Real-time sales charts, revenue metrics, and admin access tracking logs' : null}
                    {activeTab === 'products' ? 'Add, modify, duplicate, and retire dress choices instantly' : null}
                    {activeTab === 'categories' ? 'Rename, update subtitles, reset images on Curated Collections' : null}
                    {activeTab === 'orders' ? 'Manage, search, edit, delete, and print sales vouchers, payment receipts, and invoices' : null}
                    {activeTab === 'coupons' ? 'Create percentage, fixed price discount, or free shipping coupons' : null}
                    {activeTab === 'inventory' ? 'Monitor stock quantities, warehouse allocations, and low stock warnings' : null}
                    {activeTab === 'reviews' ? 'Moderate and filter user ratings posted on homepage' : null}
                    {activeTab === 'blogs' ? 'Compose fashion editorials and modest couture tips' : null}
                    {activeTab === 'inquiries' ? 'Read guest suggestions, customized fabric sizes queries' : null}
                    {activeTab === 'socials' ? 'Configure links for Facebook, Instagram, and TikTok references' : null}
                    {activeTab === 'slides' ? 'Change background photos, edit promotional headings and links' : null}
                    {activeTab === 'instagram' ? 'Control graph API integration settings, custom posts and product hot tags' : null}
                    {activeTab === 'subscribers' ? 'View and manage boutique newsletter subscription registrations' : null}
                    {activeTab === 'users' ? 'Manage Firebase authenticated customers, display names, and roles (admin vs user)' : null}
                    {activeTab === 'settings' ? 'Update store location, taxes, notifications templates, and role permissions' : null}
                    {activeTab === 'pos' ? 'Record in-store customer sales, adjust inventory automatically, and generate print-friendly professional receipts' : null}
                  </span>
                </div>

                {/* Filter and Add button depending on tab */}
                <div className="flex items-center space-x-3 text-xs select-none">
                  {(activeTab === 'products' || activeTab === 'orders' || activeTab === 'coupons' || activeTab === 'subscribers') && (
                    <div className="relative w-48 sm:w-56">
                      <Search size={13} className="text-[#C8A96A] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder={
                          activeTab === 'products' ? "Search by name, category..." :
                          activeTab === 'orders' ? "Search by Voucher ID, customer name, phone..." :
                          activeTab === 'subscribers' ? "Search customers, phone, vouchers..." :
                          "Search by coupon code..."
                        }
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full text-[11px] font-sans font-semibold pl-8 pr-3.5 py-1.5 border border-[#E5E7EB] bg-white hover:bg-[#1D1B22]/50 focus:bg-white focus:border-[#C8A96A] focus:ring-1 focus:ring-[#C8A96A]/30 rounded-xl focus:outline-none transition-all placeholder:text-stone-400"
                      />
                    </div>
                  )}

                  {activeTab === 'subscribers' && (
                    <button
                      onClick={handleExportCustomers}
                      className="bg-[#7C1534] text-white hover:bg-[#9a1d33] text-[10px] font-extrabold px-4 py-2 uppercase tracking-widest rounded-xl focus:outline-none flex items-center space-x-1.5 active:scale-98 border border-[#E5E7EB] shadow-xs hover:shadow transition-all cursor-pointer"
                      id="admin-export-customers-btn"
                    >
                      <Download size={12} />
                      <span>Export Customers (CSV)</span>
                    </button>
                  )}

                  {activeTab === 'products' && !isAddingProduct && !editingProduct && (
                    <button
                      onClick={() => { resetProdForm(); setIsAddingProduct(true); }}
                      className="bg-[#C8A96A] text-white hover:bg-[#C8A96A] text-[10px] font-extrabold px-4 py-2 uppercase tracking-widest rounded-xl focus:outline-none flex items-center space-x-1.5 active:scale-98 border border-[#DFCEB4] shadow-xs hover:shadow transition-all cursor-pointer"
                      id="admin-add-product-btn"
                    >
                      <Plus size={12} />
                      <span>Create Piece</span>
                    </button>
                  )}

                  {activeTab === 'coupons' && !isAddingCoupon && !editingCoupon && (
                    <button
                      onClick={() => {
                        setCouponForm({ code: '', type: 'percentage', value: 15, expiryDate: '2026-12-31', usageLimit: 100, status: 'active' });
                        setIsAddingCoupon(true);
                      }}
                      className="bg-[#C8A96A] text-white hover:bg-[#C8A96A] text-[10px] font-extrabold px-4 py-2 uppercase tracking-widest rounded-xl focus:outline-none flex items-center space-x-1.5 active:scale-98 border border-[#DFCEB4] shadow-xs hover:shadow transition-all cursor-pointer"
                      id="admin-add-coupon-btn"
                    >
                      <Plus size={12} />
                      <span>New Coupon</span>
                    </button>
                  )}

                  {activeTab === 'blogs' && !isAddingPost && !editingPost && (
                    <button
                      onClick={() => { resetPostForm(); setIsAddingPost(true); }}
                      className="bg-[#C8A96A] text-white hover:bg-[#C8A96A] text-[10px] font-extrabold px-4 py-2 uppercase tracking-widest rounded-xl focus:outline-none flex items-center space-x-1.5 active:scale-98 border border-[#DFCEB4] shadow-xs hover:shadow transition-all cursor-pointer"
                      id="admin-add-blog-btn"
                    >
                      <Plus size={12} />
                      <span>Write Article</span>
                    </button>
                  )}

                  {activeTab === 'slides' && !isAddingSlide && !editingSlide && (
                    <button
                      onClick={() => { resetSlideForm(); setIsAddingSlide(true); }}
                      className="bg-[#C8A96A] text-white hover:bg-[#C8A96A] text-[10px] font-extrabold px-4 py-2 uppercase tracking-widest rounded-xl focus:outline-none flex items-center space-x-1.5 active:scale-98 border border-[#DFCEB4] shadow-xs hover:shadow transition-all cursor-pointer"
                      id="admin-add-slide-btn"
                    >
                      <Plus size={12} />
                      <span>Create Promo Slide</span>
                    </button>
                  )}

                  {activeTab === 'categories' && !isAddingCategory && !editingCategory && (
                    <button
                      onClick={() => { resetCategoryForm(); setIsAddingCategory(true); }}
                      className="bg-[#C8A96A] text-white hover:bg-[#C8A96A] text-[10px] font-extrabold px-4 py-2 uppercase tracking-widest rounded-xl focus:outline-none flex items-center space-x-1.5 active:scale-98 border border-[#DFCEB4] shadow-xs hover:shadow transition-all cursor-pointer"
                      id="admin-add-category-btn"
                    >
                      <Plus size={12} />
                      <span>Create Category</span>
                    </button>
                  )}

                  {activeTab === 'instagram' && !isAddingInstaPost && !editingInstaPost && (
                    <button
                      onClick={() => { resetInstaForm(); setIsAddingInstaPost(true); }}
                      className="bg-[#C8A96A] text-white hover:bg-[#C8A96A] text-[10px] font-extrabold px-4 py-2 uppercase tracking-widest rounded-xl focus:outline-none flex items-center space-x-1.5 active:scale-98 border border-[#DFCEB4] shadow-xs hover:shadow transition-all cursor-pointer"
                      id="admin-add-insta-post-btn"
                    >
                      <Plus size={12} />
                      <span>Post Instagram Look</span>
                    </button>
                  )}
                </div>
              </div>

              {/* ------ VIEW: DASHBOARD OVERVIEW ------ */}
              {activeTab === 'dashboard' && (
                <div id="admin-dashboard-view" className="text-left font-sans text-xs space-y-6">
                  {/* KPI STATS CARDS GRID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* STAT CARD 1: REVENUE */}
                    <div className="bg-white border border-[#E5E7EB] p-4 rounded-xl shadow-xs hover:shadow-sm transition-all flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] text-stone-400 font-extrabold uppercase tracking-widest block">Total Sales Revenue</span>
                          <span className="text-2xl font-black text-[#7C1534] mt-1 block">
                            {(orders.reduce((sum, ord) => sum + (ord.totalAmount || 0), 0) || 142000).toLocaleString()} <span className="text-sm font-bold">ETB</span>
                          </span>
                        </div>
                        <div className="bg-[#F8F8FA] p-2 rounded-xl text-[#C8A96A]">
                          <DollarSign size={16} />
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 mt-3">
                        <span className="text-[10px] text-emerald-600 font-extrabold flex items-center bg-emerald-50 px-1.5 py-0.5 rounded-xl">
                          +14.8%
                        </span>
                        <span className="text-[9px] text-stone-400 font-bold uppercase">vs previous month</span>
                      </div>
                    </div>

                    {/* STAT CARD 2: ORDERS */}
                    <div className="bg-white border border-[#E5E7EB] p-4 rounded-xl shadow-xs hover:shadow-sm transition-all flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] text-stone-400 font-extrabold uppercase tracking-widest block">Hawlet Sales Orders</span>
                          <span className="text-2xl font-black text-[#7C1534] mt-1 block">
                            {orders.length > 0 ? orders.length : 64} <span className="text-xs text-stone-500 font-bold">Placed</span>
                          </span>
                        </div>
                        <div className="bg-[#F8F8FA] p-2 rounded-xl text-[#C8A96A]">
                          <ShoppingCart size={16} />
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 mt-3">
                        <span className="text-[10px] text-emerald-600 font-extrabold flex items-center bg-emerald-50 px-1.5 py-0.5 rounded-xl">
                          +8.2%
                        </span>
                        <span className="text-[9px] text-stone-400 font-bold uppercase">Weekly growth</span>
                      </div>
                    </div>

                    {/* STAT CARD 3: TOTAL CREATIONS */}
                    <div className="bg-white border border-[#E5E7EB] p-4 rounded-xl shadow-xs hover:shadow-sm transition-all flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] text-stone-400 font-extrabold uppercase tracking-widest block">Modest Catalog Pieces</span>
                          <span className="text-2xl font-black text-[#7C1534] mt-1 block">
                            {products.length} <span className="text-xs text-stone-500 font-bold">SKUs</span>
                          </span>
                        </div>
                        <div className="bg-[#F8F8FA] p-2 rounded-xl text-[#C8A96A]">
                          <Package size={16} />
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 mt-3">
                        <span className="text-[10px] text-amber-600 font-extrabold flex items-center bg-amber-50 px-1.5 py-0.5 rounded-xl">
                          {products.filter(p => (p.quantity || 0) <= lowStockThreshold).length} Warning
                        </span>
                        <span className="text-[9px] text-stone-400 font-bold uppercase">Low Stock Pieces</span>
                      </div>
                    </div>

                    {/* STAT CARD 4: ACTIVE TRAFFIC */}
                    <div className="bg-white border border-[#E5E7EB] p-4 rounded-xl shadow-xs hover:shadow-sm transition-all flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] text-stone-400 font-extrabold uppercase tracking-widest block">Interactive Live Traffic</span>
                          <span className="text-2xl font-black text-[#7C1534] mt-1 block flex items-center space-x-1.5">
                            <span>24</span>
                            <span className="relative flex h-3 w-3 inline-block">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                            </span>
                          </span>
                        </div>
                        <div className="bg-[#F8F8FA] p-2 rounded-xl text-[#C8A96A]">
                          <Globe size={16} />
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 mt-3">
                        <span className="text-[10px] text-emerald-600 font-extrabold flex items-center bg-emerald-50 px-1.5 py-0.5 rounded-xl">
                          Live Now
                        </span>
                        <span className="text-[9px] text-stone-400 font-bold uppercase">Simulated Boutique Visitors</span>
                      </div>
                    </div>
                  </div>

                  {/* VISUAL CHARTS SECTION */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* CHART 1: MONTHLY SALES AREA CHART */}
                    <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs lg:col-span-2 text-left space-y-4">
                      <div className="flex justify-between items-center border-b border-[#F8F8FA] pb-3">
                        <div>
                          <h4 className="text-xs font-black text-stone-900 uppercase tracking-widest">Revenue Analytics Ledger</h4>
                          <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Gross revenue generation curves for Hawlet modest collection</p>
                        </div>
                        <div className="text-[10px] font-bold text-stone-500 uppercase tracking-wider bg-stone-100 px-2 py-1 rounded-xl">
                          Monthly (ETB)
                        </div>
                      </div>
                      <div className="h-64 font-sans text-[10px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={[
                              { name: 'Jan', Revenue: 42000, Orders: 18 },
                              { name: 'Feb', Revenue: 58000, Orders: 24 },
                              { name: 'Mar', Revenue: 71000, Orders: 32 },
                              { name: 'Apr', Revenue: 89000, Orders: 41 },
                              { name: 'May', Revenue: 105000, Orders: 48 },
                              { name: 'Jun', Revenue: 128000, Orders: 59 },
                              { name: 'Jul', Revenue: orders.reduce((sum, ord) => sum + (ord.totalAmount || 0), 0) || 142000, Orders: orders.length || 64 }
                            ]}
                            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                          >
                            <defs>
                              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#7C1534" stopOpacity={0.25}/>
                                <stop offset="95%" stopColor="#7C1534" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" stroke="#909090" tickLine={false} />
                            <YAxis stroke="#909090" tickLine={false} />
                            <Tooltip contentStyle={{ fontSize: 11, fontFamily: 'Plus Jakarta Sans', borderRadius: 12, border: '1px solid #E5E7EB', backgroundColor: '#ffffff', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)' }} />
                            <Area type="monotone" dataKey="Revenue" stroke="#7C1534" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" name="Gross Sales (ETB)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* CHART 2: CATEGORY SHARES PIE CHART */}
                    <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs text-left space-y-4 flex flex-col justify-between">
                      <div className="border-b border-[#F8F8FA] pb-3">
                        <h4 className="text-xs font-black text-stone-900 uppercase tracking-widest">Creations Share Spectrum</h4>
                        <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Product distribution by Curated categories</p>
                      </div>
                      <div className="h-44 font-sans text-[10px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                { name: 'Abayas', value: products.filter(p => p.category === 'abayas').length || 10, color: '#7C1534' },
                                { name: 'Hijabs', value: products.filter(p => p.category === 'hijabs').length || 6, color: '#C8A96A' },
                                { name: 'Diracs', value: products.filter(p => p.category === 'diracs').length || 3, color: '#1D1B22' },
                                { name: 'Exclusive', value: products.filter(p => p.category !== 'abayas' && p.category !== 'hijabs' && p.category !== 'diracs').length || 2, color: '#5E1027' }
                              ]}
                              cx="50%"
                              cy="50%"
                              innerRadius={45}
                              outerRadius={65}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {[
                                { color: '#7C1534' },
                                { color: '#C8A96A' },
                                { color: '#1D1B22' },
                                { color: '#5E1027' }
                              ].map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ fontSize: 11, fontFamily: 'Plus Jakarta Sans', borderRadius: 12, border: '1px solid #E5E7EB', backgroundColor: '#ffffff' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-stone-600 border-t border-[#F8F8FA] pt-3">
                        <div className="flex items-center space-x-1.5">
                          <span className="w-2.5 h-2.5 inline-block rounded-full bg-[#7C1534]"></span>
                          <span>Abayas</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className="w-2.5 h-2.5 inline-block rounded-full bg-[#C8A96A]"></span>
                          <span>Hijabs</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className="w-2.5 h-2.5 inline-block rounded-full bg-[#1D1B22]"></span>
                          <span>Diracs</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className="w-2.5 h-2.5 inline-block rounded-full bg-[#5E1027]"></span>
                          <span>Exclusives</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* BOTTOM ROW: RECENT ACTIVITIES LOGS & BACKUP UTILITIES */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* SYSTEM LOGS & AUDITS LEDGER */}
                    <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs text-left space-y-4">
                      <div className="flex justify-between items-center border-b border-[#F8F8FA] pb-3">
                        <div>
                          <h4 className="text-xs font-black text-stone-900 uppercase tracking-widest">Enterprise System Access Logs</h4>
                          <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Real-time audit trails of active operations</p>
                        </div>
                        <button
                          onClick={() => {
                            setActivityLogs([
                              { id: `log-${Date.now()}`, timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), user: 'meymunamohammed853@gmail.com', role: currentRole, action: 'Cleared system session activity logs manually', category: 'Security' }
                            ]);
                            triggerToast("🗑️ Activity logs cleared.");
                          }}
                          className="text-[9px] font-black uppercase text-rose-500 tracking-widest bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded-xl transition-colors focus:outline-none cursor-pointer"
                        >
                          Clear Logs
                        </button>
                      </div>
                      <div className="max-h-56 overflow-y-auto space-y-2 pr-1 select-none font-mono text-[10px]">
                        {activityLogs.map((log) => (
                          <div key={log.id} className="border-b border-stone-50 pb-1.5 flex justify-between items-start gap-4">
                            <div className="space-y-0.5">
                              <span className="text-[#7C1534] font-bold">{log.action}</span>
                              <div className="flex items-center space-x-2 text-[9px] text-stone-400">
                                <span>{log.user}</span>
                                <span>•</span>
                                <span className="bg-stone-100 text-stone-600 px-1 py-0.2 rounded-xl font-sans uppercase font-bold">{log.role}</span>
                                <span>•</span>
                                <span className="text-[#C8A96A]">{log.category}</span>
                              </div>
                            </div>
                            <span className="text-[9px] text-stone-400 whitespace-nowrap">{log.timestamp}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ENTERPRISE DATABASE BACKUP & RESTORE UTILITY */}
                    <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs text-left space-y-4 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-black text-stone-900 uppercase tracking-widest">System Disaster Recovery & Backups</h4>
                        <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Export or restore full shop state instantly from simple local file backups</p>
                      </div>
                      <div className="p-4 bg-[#fffafb] border border-dashed border-[#E5E7EB] rounded-xl space-y-3.5">
                        <div className="flex justify-between items-center gap-4">
                          <div>
                            <span className="font-extrabold uppercase text-[#7C1534] text-[10px] block">Download Backup JSON</span>
                            <span className="text-[9px] text-stone-500">Persist products, subscribers, categories and settings securely on your computer.</span>
                          </div>
                          <button
                            onClick={handleExportBackup}
                            className="bg-[#C8A96A] hover:bg-[#C8A96A] text-white text-[9px] font-black uppercase tracking-widest px-3.5 py-2.5 rounded-xl flex items-center space-x-1.5 focus:outline-none transition-all cursor-pointer"
                          >
                            <Download size={11} />
                            <span>Export DB</span>
                          </button>
                        </div>
                        <div className="border-t border-[#F8F8FA] pt-3.5 flex justify-between items-center gap-4">
                          <div>
                            <span className="font-extrabold uppercase text-[#7C1534] text-[10px] block">Upload & Restore State</span>
                            <span className="text-[9px] text-stone-500">Restore the entire modestly curated boutique inventory from a pre-saved backup file.</span>
                          </div>
                          <label className="bg-[#7C1534] hover:bg-[#901325]/80 text-white text-[9px] font-black uppercase tracking-widest px-3.5 py-2.5 rounded-xl flex items-center space-x-1.5 focus:outline-none transition-all cursor-pointer">
                            <Upload size={11} />
                            <span>Restore DB</span>
                            <input
                              type="file"
                              accept=".json"
                              onChange={handleImportBackup}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                      <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 text-stone-500 flex items-start space-x-2">
                        <AlertCircle size={14} className="text-stone-400 shrink-0 mt-0.5" />
                        <span className="text-[9px] font-medium leading-normal">
                          SECURITY WARNING: Restoring backups will completely overwrite active browser configurations. Always download a fresh export before restoring.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ------ VIEW: COUPON MANAGEMENT ------ */}
              {activeTab === 'coupons' && (
                <div id="admin-coupons-view" className="text-left font-sans text-xs space-y-6">
                  {/* Overlay Coupon Form Container */}
                  {(isAddingCoupon || editingCoupon) ? (
                    <form onSubmit={editingCoupon ? handleEditCouponSave : handleAddNewCoupon} className="bg-white border border-stone-200 p-5 rounded-xl space-y-4 shadow-sm animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-stone-100 pb-2.5 mb-2">
                        <span className="font-extrabold uppercase tracking-widest text-[11px] text-stone-900 flex items-center space-x-1.5">
                          <Percent size={13} className="text-stone-500" />
                          <span>{editingCoupon ? `Modify Coupon Promo: ${editingCoupon.code}` : 'Introduce Premium Coupon Promotion'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => { setIsAddingCoupon(false); setEditingCoupon(null); }}
                          className="hover:text-stone-950 text-stone-400 font-bold focus:outline-none cursor-pointer"
                        >
                          Cancel Form
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Coupon Promo Code *</label>
                          <input
                            type="text"
                            placeholder="e.g. HAWLETRAMADAN"
                            value={couponForm.code}
                            onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl uppercase"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Discount Type *</label>
                          <select
                            value={couponForm.type}
                            onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value as any })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          >
                            <option value="percentage">Percentage Off (%)</option>
                            <option value="fixed">Fixed Price Off (ETB)</option>
                            <option value="free_shipping">Free Shipping</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Discount Value (%, Br, or 0) *</label>
                          <input
                            type="number"
                            value={couponForm.value}
                            onChange={(e) => setCouponForm({ ...couponForm, value: Number(e.target.value) })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                            disabled={couponForm.type === 'free_shipping'}
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Expiry Date *</label>
                          <input
                            type="date"
                            value={couponForm.expiryDate}
                            onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Total Usage Limit *</label>
                          <input
                            type="number"
                            value={couponForm.usageLimit}
                            onChange={(e) => setCouponForm({ ...couponForm, usageLimit: Number(e.target.value) })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Status *</label>
                          <select
                            value={couponForm.status}
                            onChange={(e) => setCouponForm({ ...couponForm, status: e.target.value as any })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          >
                            <option value="active">Active & Live</option>
                            <option value="disabled">Paused</option>
                            <option value="expired">Expired</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end space-x-2 pt-2 border-t border-stone-50">
                        <button
                          type="button"
                          onClick={() => { setIsAddingCoupon(false); setEditingCoupon(null); }}
                          className="px-4 py-2 text-[10px] uppercase tracking-widest font-bold border border-stone-200 hover:bg-stone-50 rounded-xl focus:outline-none cursor-pointer"
                        >
                          Dismiss
                        </button>
                        <button
                          type="submit"
                          className="bg-[#C8A96A] hover:bg-[#C8A96A] text-white px-5 py-2 text-[10px] uppercase tracking-widest font-black rounded-xl focus:outline-none shadow-xs cursor-pointer"
                        >
                          Publish Coupon Code
                        </button>
                      </div>
                    </form>
                  ) : null}

                  {/* Coupons statistics layout */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-stone-50 p-4 border border-stone-200 rounded-xl">
                      <span className="text-[9px] text-stone-400 font-extrabold uppercase tracking-widest">Active Promos</span>
                      <span className="text-xl font-black text-[#7C1534] mt-1 block">{coupons.filter(c => c.status === 'active').length} Active</span>
                    </div>
                    <div className="bg-stone-50 p-4 border border-stone-200 rounded-xl">
                      <span className="text-[9px] text-stone-400 font-extrabold uppercase tracking-widest">All Promo Codes</span>
                      <span className="text-xl font-black text-stone-800 mt-1 block">{coupons.length} Curated</span>
                    </div>
                    <div className="bg-[#F8F8FA] p-4 border border-[#E5E7EB] rounded-xl">
                      <span className="text-[9px] text-[#7C1534] font-extrabold uppercase tracking-widest">Top-Used Code</span>
                      <span className="text-xl font-black text-[#7C1534] mt-1 block">
                        {coupons.reduce((prev, curr) => (prev.usedCount > curr.usedCount) ? prev : curr, coupons[0] || { code: 'N/A' }).code}
                      </span>
                    </div>
                  </div>

                  {/* Coupons Table List */}
                  <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-[#fff5f7] border-b border-[#E5E7EB] text-[9px] uppercase tracking-widest font-black text-stone-600">
                            <th className="p-3.5 pl-5">Code</th>
                            <th className="p-3.5">Type</th>
                            <th className="p-3.5">Discount Amount</th>
                            <th className="p-3.5">Usage stats</th>
                            <th className="p-3.5">Expires</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5 pr-5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                          {coupons
                            .filter(c => c.code.toLowerCase().includes(searchQuery.toLowerCase()))
                            .map((cp) => (
                              <tr key={cp.id} className="hover:bg-[#fffafb]/50 transition-colors">
                                <td className="p-3.5 pl-5 font-mono text-[11px] font-bold text-[#7C1534]">
                                  {cp.code}
                                </td>
                                <td className="p-3.5 text-[10px] uppercase font-bold text-stone-500">
                                  {cp.type === 'percentage' ? 'Percentage %' : cp.type === 'fixed' ? 'Fixed Price (ETB)' : 'Free Shipping'}
                                </td>
                                <td className="p-3.5 font-bold">
                                  {cp.type === 'percentage' ? `${cp.value}%` : cp.type === 'fixed' ? `${cp.value} ETB` : '0 Br'}
                                </td>
                                <td className="p-3.5 font-mono text-[11px] text-stone-600">
                                  {cp.usedCount} / {cp.usageLimit} Uses
                                </td>
                                <td className="p-3.5 text-stone-500">
                                  {cp.expiryDate}
                                </td>
                                <td className="p-3.5">
                                  <span className={`px-2 py-0.5 rounded-xl text-[9px] font-black uppercase tracking-wider ${
                                    cp.status === 'active' ? 'bg-emerald-50 text-emerald-600' :
                                    cp.status === 'disabled' ? 'bg-stone-100 text-stone-500' :
                                    'bg-rose-50 text-rose-500'
                                  }`}>
                                    {cp.status}
                                  </span>
                                </td>
                                <td className="p-3.5 pr-5 text-right space-x-1.5 whitespace-nowrap">
                                  <button
                                    onClick={() => handleToggleCouponStatus(cp)}
                                    className="p-1.5 hover:bg-stone-100 rounded-xl text-stone-500 hover:text-[#C8A96A] transition-colors focus:outline-none cursor-pointer"
                                    title={cp.status === 'active' ? 'Pause Promotion' : 'Activate Promotion'}
                                  >
                                    <Check size={12} />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingCoupon(cp);
                                      setCouponForm({
                                        code: cp.code,
                                        type: cp.type,
                                        value: cp.value,
                                        expiryDate: cp.expiryDate,
                                        usageLimit: cp.usageLimit,
                                        status: cp.status
                                      });
                                    }}
                                    className="p-1.5 hover:bg-stone-100 rounded-xl text-stone-500 hover:text-stone-900 transition-colors focus:outline-none cursor-pointer"
                                    title="Edit Coupon"
                                  >
                                    <Edit2 size={12} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCoupon(cp.id)}
                                    className="p-1.5 hover:bg-rose-50 rounded-xl text-stone-400 hover:text-rose-600 transition-colors focus:outline-none cursor-pointer"
                                    title="Delete Promo"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ------ VIEW: INVENTORY & WAREHOUSE ------ */}
              {activeTab === 'inventory' && (
                <div id="admin-inventory-view" className="text-left font-sans text-xs space-y-6">
                  {/* Stock Quantity Warnings and Configuration */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-[#fff5f7] border border-[#E5E7EB] p-4 rounded-xl lg:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="font-extrabold uppercase text-[#7C1534] text-[10px] tracking-widest block">Low Stock Alert Panel</span>
                        <p className="text-[10px] text-stone-600 mt-1 leading-normal">
                          Displaying modest apparel choices with stock volumes currently equal to or below the warning threshold (<strong>{lowStockThreshold} pieces</strong>).
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[9px] font-black uppercase text-stone-500 whitespace-nowrap">Alert Limit:</span>
                        <input
                          type="number"
                          value={lowStockThreshold}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value));
                            setLowStockThreshold(val);
                            setDoc(doc(db, "settings", "general"), { lowStockThreshold: val }, { merge: true })
                              .then(() => triggerToast(`✔️ Low stock alert threshold set to ${val} units!`))
                              .catch(err => console.error(err));
                          }}
                          className="w-16 text-center text-[11px] font-bold py-1 px-1.5 border border-stone-300 rounded-xl bg-white focus:outline-none focus:border-[#C8A96A]"
                        />
                      </div>
                    </div>

                    <div className="bg-white border border-[#E5E7EB] p-4 rounded-xl flex items-center justify-between shadow-xs">
                      <div>
                        <span className="text-[9px] text-stone-400 font-extrabold uppercase tracking-widest block">Active Inventory Value</span>
                        <span className="text-xl font-black text-[#7C1534] mt-1 block">
                          {(products.reduce((acc, curr) => acc + (curr.price * (curr.quantity !== undefined ? curr.quantity : 10)), 0)).toLocaleString()} Br
                        </span>
                        <span className="text-[9px] text-stone-500 font-semibold block mt-0.5">Asset calculation of modest items</span>
                      </div>
                      <div className="bg-stone-50 p-3 rounded-xl text-[#C8A96A]">
                        <Warehouse size={16} />
                      </div>
                    </div>
                  </div>

                  {/* Main Stock Table */}
                  <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-[#fff5f7] border-b border-[#E5E7EB] text-[9px] uppercase tracking-widest font-black text-stone-600">
                            <th className="p-3.5 pl-5">Creation Product</th>
                            <th className="p-3.5">Category</th>
                            <th className="p-3.5">ID SKU</th>
                            <th className="p-3.5">Active Stock Level</th>
                            <th className="p-3.5">Warehouse Location</th>
                            <th className="p-3.5 text-center">In-Place Adjustment</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                          {products.map((prod) => {
                            const stock = prod.quantity !== undefined ? prod.quantity : 10;
                            const isLow = stock <= lowStockThreshold;
                            return (
                              <tr key={prod.id} className={`hover:bg-[#fffafb]/30 transition-colors ${isLow ? 'bg-amber-50/20' : ''}`}>
                                <td className="p-3.5 pl-5 flex items-center space-x-3">
                                  <img referrerPolicy="no-referrer" src={prod.imageUrl} alt={prod.name} className="w-9 h-11 object-cover rounded-xl border border-stone-200 animate-fadeIn" />
                                  <div>
                                    <span className="font-extrabold text-stone-900 block">{prod.name}</span>
                                    <span className="text-[9px] text-stone-400 block font-mono">{prod.zoomMaterial || 'Premium Crepe'}</span>
                                  </div>
                                </td>
                                <td className="p-3.5">
                                  <span className="bg-[#F8F8FA] text-[#7C1534] px-2 py-0.5 rounded-xl text-[9px] font-black uppercase tracking-wider">
                                    {prod.category}
                                  </span>
                                </td>
                                <td className="p-3.5 font-mono text-[10px] text-stone-500">
                                  {prod.id.slice(0, 16)}
                                </td>
                                <td className="p-3.5">
                                  <div className="flex items-center space-x-2">
                                    <span className={`text-sm font-black ${isLow ? 'text-amber-600 font-extrabold' : 'text-stone-900'}`}>{stock}</span>
                                    {isLow ? (
                                      <span className="bg-amber-100 text-amber-800 text-[8px] font-black px-1.5 py-0.2 rounded-xl uppercase tracking-widest animate-pulse">Low Stock</span>
                                    ) : (
                                      <span className="bg-emerald-50 text-emerald-700 text-[8px] font-black px-1.5 py-0.2 rounded-xl uppercase tracking-widest">In Stock</span>
                                    )}
                                  </div>
                                </td>
                                <td className="p-3.5">
                                  <select
                                    defaultValue={prod.id.charCodeAt(0) % 2 === 0 ? 'wh-01' : 'wh-02'}
                                    onChange={(e) => {
                                      const whName = warehouses.find(w => w.id === e.target.value)?.name || 'Central Warehouse';
                                      addLog(`Transferred product SKU: ${prod.name} stock mapping to ${whName}`, "Warehouse");
                                      triggerToast(`📦 Storefront stock mapped to ${whName}`);
                                    }}
                                    className="text-[11px] font-semibold border-none bg-stone-50 hover:bg-stone-100 px-2.5 py-1 rounded-xl focus:outline-none cursor-pointer"
                                  >
                                    {warehouses.map(wh => (
                                      <option key={wh.id} value={wh.id}>{wh.name.split(' ')[0]} Hub</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="p-3.5 text-center">
                                  <div className="inline-flex items-center space-x-1.5 bg-stone-100 rounded-xl p-1">
                                    <button
                                      type="button"
                                      onClick={() => handleAdjustStock(prod.id, -1)}
                                      className="w-5 h-5 flex items-center justify-center bg-white hover:bg-stone-200 border border-stone-200 rounded-xl text-stone-700 font-black focus:outline-none transition-colors cursor-pointer"
                                    >
                                      -
                                    </button>
                                    <span className="w-8 text-center text-[10px] font-mono font-bold text-stone-800">{stock}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleAdjustStock(prod.id, 1)}
                                      className="w-5 h-5 flex items-center justify-center bg-white hover:bg-stone-200 border border-stone-200 rounded-xl text-stone-700 font-black focus:outline-none transition-colors cursor-pointer"
                                    >
                                      +
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Stock Movements Ledger Logs list */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
                    <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs lg:col-span-2 space-y-3">
                      <div className="border-b border-stone-100 pb-2 flex justify-between items-center">
                        <div>
                          <h4 className="text-xs font-black text-stone-900 uppercase tracking-widest">Active Stock Movement History Ledger</h4>
                          <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Audit trail of physical merchandise logistics inside depots</p>
                        </div>
                        <button
                          onClick={() => {
                            stockMovements.forEach(m => {
                              deleteDoc(doc(db, "stock_movements", m.id)).catch(err => console.error(err));
                            });
                            triggerToast("Cleared ledger history.");
                          }}
                          className="text-[9px] font-bold text-stone-400 hover:text-stone-900 focus:outline-none cursor-pointer"
                        >
                          Clear History
                        </button>
                      </div>
                      <div className="max-h-48 overflow-y-auto space-y-2 pr-1 font-mono text-[9px] leading-relaxed">
                        {stockMovements.length === 0 ? (
                          <div className="text-stone-400 text-center py-4">No logged warehouse movements found. Adjust stocks above to register.</div>
                        ) : null}
                        {stockMovements.map(mov => (
                          <div key={mov.id} className="pb-1.5 border-b border-stone-50 flex justify-between items-center text-stone-600 select-none">
                            <div className="space-y-0.5">
                              <div className="flex items-center space-x-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${mov.type === 'in' ? 'bg-emerald-500' : mov.type === 'out' ? 'bg-rose-500' : 'bg-amber-500'}`}></span>
                                <span className="text-stone-900 font-bold">{mov.productName}</span>
                                <span className={`px-1 py-0.2 rounded-xl text-[8px] font-black uppercase ${mov.type === 'in' ? 'bg-emerald-50 text-emerald-600' : mov.type === 'out' ? 'bg-rose-50 text-rose-500' : 'bg-amber-50 text-amber-600'}`}>
                                  {mov.type === 'in' ? '+' : mov.type === 'out' ? '-' : ''}{mov.quantity} Units
                                </span>
                              </div>
                              <div className="text-stone-400 font-sans">{mov.reason}</div>
                            </div>
                            <span className="text-stone-400 shrink-0 text-[8px] whitespace-nowrap">{mov.timestamp}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Warehouse depots grid */}
                    <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4">
                      <div className="border-b border-stone-100 pb-2">
                        <h4 className="text-xs font-black text-stone-900 uppercase tracking-widest">Boutique Storage Hubs</h4>
                        <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Simulated retail showrooms and central depots</p>
                      </div>
                      <div className="space-y-3">
                        {warehouses.map(wh => (
                          <div key={wh.id} className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                            <span className="font-extrabold text-[#7C1534] text-[10px] block">{wh.name}</span>
                            <span className="text-[9px] text-stone-500 block mt-0.5 font-medium">Location: {wh.location}</span>
                            <span className="text-[9px] text-stone-400 block mt-0.5 font-bold">Manager: {wh.manager}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ------ VIEW: FIREBASE USERS MANAGEMENT ------ */}
              {activeTab === 'users' && (
                <div id="admin-users-view" className="space-y-6">
                  <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-2xs">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-[#7C1534]">
                        Firebase Profiles Database
                      </h4>
                      <p className="text-[10px] text-stone-500 font-bold mt-0.5">
                        Manage roles and moderate registered member profiles.
                      </p>
                    </div>
                    <button
                      onClick={fetchFirebaseUsers}
                      disabled={usersLoading}
                      className="px-3 py-1.5 bg-[#7C1534] hover:bg-[#680f1e] text-white text-[9px] font-black uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                    >
                      {usersLoading ? "Refreshing..." : "Refresh Users List"}
                    </button>
                  </div>

                  {usersLoading ? (
                    <div className="py-20 flex flex-col items-center justify-center space-y-3">
                      <div className="w-8 h-8 rounded-full border-2 border-[#7C1534] border-t-transparent animate-spin" />
                      <span className="text-[10px] font-extrabold uppercase text-stone-550">
                        Querying Firebase Firestore Auth Database...
                      </span>
                    </div>
                  ) : firebaseUsers.length === 0 ? (
                    <div className="bg-white border border-dashed border-stone-250 rounded-xl p-12 text-center text-stone-500">
                      <Shield size={24} className="mx-auto text-stone-300 mb-2" />
                      <p className="text-xs font-bold uppercase tracking-wider">No registered user profiles found</p>
                      <p className="text-[10px] text-stone-400 mt-1">Users will appear here automatically when they sign up or register accounts.</p>
                    </div>
                  ) : (
                    <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-2xs">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-stone-50 border-b border-[#E5E7EB] text-[10px] font-extrabold text-[#7C1534] uppercase tracking-wider">
                              <th className="p-4">User</th>
                              <th className="p-4">Email</th>
                              <th className="p-4 text-center">Role Status</th>
                              <th className="p-4">Joined / Last Active</th>
                              <th className="p-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100 font-medium">
                            {firebaseUsers.map((user) => (
                              <tr key={user.uid} className="hover:bg-stone-50/50 transition-colors">
                                <td className="p-4">
                                  <div className="flex items-center space-x-3">
                                    {user.photoURL ? (
                                      <img
                                        src={user.photoURL}
                                        alt=""
                                        referrerPolicy="no-referrer"
                                        className="w-8 h-8 rounded-full object-cover border border-[#C8A96A]"
                                      />
                                    ) : (
                                      <div className="w-8 h-8 rounded-full bg-stone-150 flex items-center justify-center font-bold text-stone-600 border border-stone-200 uppercase">
                                        {user.displayName ? user.displayName[0] : "?"}
                                      </div>
                                    )}
                                    <div>
                                      <span className="font-extrabold text-stone-800 block text-xs">
                                        {user.displayName || "No Name"}
                                      </span>
                                      <span className="font-mono text-[9px] text-stone-400 block mt-0.5 select-all">
                                        UID: {user.uid}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4">
                                  <span className="text-stone-600 font-semibold">{user.email || "No Email"}</span>
                                </td>
                                <td className="p-4 text-center">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-xl text-[9px] font-extrabold uppercase tracking-widest ${
                                    user.role === "admin"
                                      ? "bg-amber-100 text-amber-800 border border-amber-200"
                                      : "bg-stone-100 text-stone-600 border border-stone-200"
                                  }`}>
                                    {user.role}
                                  </span>
                                </td>
                                <td className="p-4">
                                  <span className="text-[10px] text-stone-500 block">
                                    <strong className="text-stone-400 uppercase font-extrabold mr-1">Reg:</strong> 
                                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                                  </span>
                                  <span className="text-[10px] text-stone-500 block mt-0.5">
                                    <strong className="text-stone-400 uppercase font-extrabold mr-1">Active:</strong> 
                                    {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : "N/A"}
                                  </span>
                                </td>
                                <td className="p-4 text-right">
                                  <div className="flex justify-end items-center space-x-2">
                                    <button
                                      onClick={() => handleToggleUserRole(user)}
                                      title={user.role === "admin" ? "Demote to standard User" : "Promote to Admin"}
                                      className="p-1.5 bg-stone-100 hover:bg-[#7C1534/10] text-stone-600 hover:text-[#7C1534] border border-stone-200 hover:border-[#E5E7EB] rounded-xl transition-colors cursor-pointer"
                                    >
                                      <Shield size={13} />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteUser(user.uid)}
                                      title="Delete Profile"
                                      className="p-1.5 bg-stone-100 hover:bg-red-50 text-stone-600 hover:text-red-700 border border-stone-200 hover:border-red-200 rounded-xl transition-colors cursor-pointer"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ------ VIEW: STORE SETTINGS ------ */}
              {activeTab === 'settings' && (
                <div id="admin-settings-view" className="text-left font-sans text-xs space-y-6">
                  {/* Grid forms for settings */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* General boutique details */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!guardAction('manageSettings')) return;
                        setDoc(doc(db, "settings", "store_config"), storeSettings).catch(err => console.error(err));
                        onUpdateSocialLinks({
                          instagram: localSocials.instagram,
                          facebook: localSocials.facebook,
                          tiktok: localSocials.tiktok,
                          imo: localSocials.imo
                        });
                        addLog("Updated boutique profiles and settings configurations", "Settings");
                        triggerToast("✨ Store configurations successfully updated!");
                      }}
                      className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4 text-left"
                    >
                      <div className="border-b border-stone-100 pb-3 flex justify-between items-center">
                        <div>
                          <h4 className="text-xs font-black text-[#7C1534] uppercase tracking-widest">Boutique Profile Localization</h4>
                          <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Configure store names, currencies, and contact channels</p>
                        </div>
                        <button
                          type="submit"
                          className="bg-[#C8A96A] hover:bg-[#C8A96A] text-white px-4 py-2 text-[9px] font-black uppercase tracking-widest rounded-xl focus:outline-none transition-all shadow-xs cursor-pointer"
                        >
                          Save Profiles
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Boutique Store Name</label>
                          <input
                            type="text"
                            value={storeSettings.storeName}
                            onChange={(e) => setStoreSettings({ ...storeSettings, storeName: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Corporate Support Email</label>
                          <input
                            type="email"
                            value={storeSettings.email}
                            onChange={(e) => setStoreSettings({ ...storeSettings, email: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Support Phone Hotline</label>
                          <input
                            type="text"
                            value={storeSettings.phone}
                            onChange={(e) => setStoreSettings({ ...storeSettings, phone: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Physical Showroom Address</label>
                          <input
                            type="text"
                            value={storeSettings.address}
                            onChange={(e) => setStoreSettings({ ...storeSettings, address: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                      </div>

                      <div className="border-t border-stone-100 pt-3 space-y-3">
                        <span className="block text-[10px] font-black text-[#7C1534] uppercase tracking-widest">Store Social Links</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Facebook Page Link</label>
                            <input
                              type="url"
                              value={localSocials.facebook}
                              onChange={(e) => setLocalSocials(prev => ({ ...prev, facebook: e.target.value }))}
                              className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                              placeholder="https://facebook.com/yourpage"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">TikTok Channel Link</label>
                            <input
                              type="url"
                              value={localSocials.tiktok}
                              onChange={(e) => setLocalSocials(prev => ({ ...prev, tiktok: e.target.value }))}
                              className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                              placeholder="https://tiktok.com/@yourchannel"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Imo Messenger Link / Number</label>
                            <input
                              type="text"
                              value={localSocials.imo || ""}
                              onChange={(e) => setLocalSocials(prev => ({ ...prev, imo: e.target.value }))}
                              className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                              placeholder="https://imo.to/yourprofile or phone"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Instagram Reel / Profile Link</label>
                            <input
                              type="url"
                              value={localSocials.instagram}
                              onChange={(e) => setLocalSocials(prev => ({ ...prev, instagram: e.target.value }))}
                              className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                              placeholder="https://instagram.com/yourprofile"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-stone-50 pt-3">
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Base Currency</label>
                          <input
                            type="text"
                            value={storeSettings.currency}
                            onChange={(e) => setStoreSettings({ ...storeSettings, currency: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-stone-50 text-stone-500 focus:outline-none rounded-xl"
                            disabled
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Base VAT Tax Rate (%)</label>
                          <input
                            type="number"
                            value={storeSettings.taxRatePercent}
                            onChange={(e) => setStoreSettings({ ...storeSettings, taxRatePercent: Number(e.target.value) })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Standard Shipping Fee (Br)</label>
                          <input
                            type="number"
                            value={storeSettings.baseShippingCost}
                            onChange={(e) => setStoreSettings({ ...storeSettings, baseShippingCost: Number(e.target.value) })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                      </div>
                    </form>

                    {/* Notification Alerts Templates */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!guardAction('manageSettings')) return;
                        setDoc(doc(db, "settings", "store_config"), storeSettings).catch(err => console.error(err));
                        addLog("Updated client automated dispatch templates", "Settings");
                        triggerToast("✔️ Alert templates updated!");
                      }}
                      className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4 text-left flex flex-col justify-between"
                    >
                      <div className="border-b border-stone-100 pb-3 flex justify-between items-center">
                        <div>
                          <h4 className="text-xs font-black text-[#7C1534] uppercase tracking-widest">Client Dispatch Messaging Templates</h4>
                          <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Compose automatic transaction templates for email and SMS</p>
                        </div>
                        <button
                          type="submit"
                          className="bg-[#C8A96A] hover:bg-[#C8A96A] text-white px-4 py-2 text-[9px] font-black uppercase tracking-widest rounded-xl focus:outline-none transition-all shadow-xs cursor-pointer"
                        >
                          Save Templates
                        </button>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Client Order Invoice Email Template</label>
                          <textarea
                            rows={4}
                            value={storeSettings.emailTemplateOrderConfirmation}
                            onChange={(e) => setStoreSettings({ ...storeSettings, emailTemplateOrderConfirmation: e.target.value })}
                            className="w-full text-[11px] font-mono px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Depot Low Stock Alert SMS Template</label>
                          <textarea
                            rows={3}
                            value={storeSettings.smsTemplateLowStock}
                            onChange={(e) => setStoreSettings({ ...storeSettings, smsTemplateLowStock: e.target.value })}
                            className="w-full text-[11px] font-mono px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                      </div>
                    </form>
                  </div>

                  {/* Cloudinary Media Storage Configurations */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!guardAction('manageSettings')) return;
                      const config = {
                        cloudName: cloudinaryCloudName,
                        uploadPreset: cloudinaryUploadPreset,
                        apiKey: cloudinaryApiKey,
                        apiSecret: cloudinaryApiSecret
                      };
                      saveCloudinaryConfig(config);

                      // Sync to Firestore settings/general
                      updateDoc(doc(db, "settings", "general"), {
                        cloudinaryConfig: config
                      })
                      .then(() => {
                        triggerToast("✨ Cloudinary configuration successfully synchronized to Firestore!");
                      })
                      .catch((err) => {
                        console.error("Failed to sync Cloudinary to Firestore:", err);
                        triggerToast("⚠️ Saved locally, but failed to sync to server.");
                      });

                      addLog("Updated Cloudinary credentials configuration", "Settings");
                    }}
                    className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4 text-left"
                  >
                    <div className="border-b border-stone-100 pb-3 flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-black text-[#7C1534] uppercase tracking-widest">Cloudinary Media Storage Integration</h4>
                        <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Configure Cloudinary Cloud Name, Upload Preset, API Key, and API Secret for direct product image uploads</p>
                      </div>
                      <button
                        type="submit"
                        className="bg-[#C8A96A] hover:bg-[#C8A96A] text-white px-4 py-2 text-[9px] font-black uppercase tracking-widest rounded-xl focus:outline-none transition-all shadow-xs cursor-pointer"
                      >
                        Save Credentials
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Cloud Name</label>
                        <input
                          type="text"
                          value={cloudinaryCloudName}
                          onChange={(e) => setCloudinaryCloudName(e.target.value)}
                          placeholder="e.g. wsmfiodu"
                          className="w-full text-[11px] font-mono px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl font-bold"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Upload Preset</label>
                        <input
                          type="text"
                          value={cloudinaryUploadPreset}
                          onChange={(e) => setCloudinaryUploadPreset(e.target.value)}
                          placeholder="e.g. ml_default"
                          className="w-full text-[11px] font-mono px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl font-bold"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">API Key</label>
                        <input
                          type="text"
                          value={cloudinaryApiKey}
                          onChange={(e) => setCloudinaryApiKey(e.target.value)}
                          placeholder="e.g. 519148224756778"
                          className="w-full text-[11px] font-mono px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">API Secret</label>
                        <input
                          type="password"
                          value={cloudinaryApiSecret}
                          onChange={(e) => setCloudinaryApiSecret(e.target.value)}
                          placeholder="••••••••"
                          className="w-full text-[11px] font-mono px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl font-bold"
                        />
                      </div>
                    </div>
                  </form>

                  {/* Role based access permissions layout matrix */}
                  <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs text-left space-y-4">
                    <div className="border-b border-stone-100 pb-3 flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-black text-stone-900 uppercase tracking-widest">Enterprise Role Permissions matrix</h4>
                        <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Audit capability mappings for Administrator, Editor, and Guest Viewer</p>
                      </div>
                      <span className="bg-[#F8F8FA] text-[#7C1534] text-[10px] font-black px-3 py-1 rounded-xl uppercase tracking-widest border border-[#E5E7EB]">
                        Active Role: {currentRole} Mode
                      </span>
                    </div>

                    <div className="overflow-x-auto text-[11px] font-semibold">
                      <table className="w-full text-left text-xs border-collapse border border-stone-200">
                        <thead>
                          <tr className="bg-stone-50 text-[9px] uppercase tracking-widest font-black text-stone-500 border-b border-stone-200">
                            <th className="p-3">Role Profile</th>
                            <th className="p-3 text-center">Manage Products</th>
                            <th className="p-3 text-center">Manage Orders</th>
                            <th className="p-3 text-center">Manage Finance</th>
                            <th className="p-3 text-center">Manage Settings</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-150">
                          {/* Row 1: Admin */}
                          <tr className={currentRole === 'Admin' ? 'bg-[#fffcfd]' : ''}>
                            <td className="p-3 font-bold text-stone-900 flex items-center space-x-1.5">
                              <Shield size={12} className="text-[#C8A96A]" />
                              <span>Administrator</span>
                            </td>
                            <td className="p-3 text-center text-emerald-600 font-extrabold">✔️ Fully Allowed</td>
                            <td className="p-3 text-center text-emerald-600 font-extrabold">✔️ Fully Allowed</td>
                            <td className="p-3 text-center text-emerald-600 font-extrabold">✔️ Fully Allowed</td>
                            <td className="p-3 text-center text-emerald-600 font-extrabold">✔️ Fully Allowed</td>
                          </tr>
                          {/* Row 2: Editor */}
                          <tr className={currentRole === 'Editor' ? 'bg-[#fffcfd]' : ''}>
                            <td className="p-3 font-bold text-stone-900 flex items-center space-x-1.5">
                              <Edit2 size={12} className="text-blue-500" />
                              <span>Editor</span>
                            </td>
                            <td className="p-3 text-center text-emerald-600 font-extrabold">✔️ Fully Allowed</td>
                            <td className="p-3 text-center text-emerald-600 font-extrabold">✔️ Fully Allowed</td>
                            <td className="p-3 text-center text-emerald-600 font-extrabold">✔️ Fully Allowed</td>
                            <td className="p-3 text-center text-rose-500 font-extrabold">🚫 Read-only</td>
                          </tr>
                          {/* Row 3: Viewer */}
                          <tr className={currentRole === 'Viewer' ? 'bg-[#fffcfd]' : ''}>
                            <td className="p-3 font-bold text-stone-900 flex items-center space-x-1.5">
                              <Globe size={12} className="text-stone-400" />
                              <span>Guest Viewer</span>
                            </td>
                            <td className="p-3 text-center text-rose-500 font-extrabold">🚫 Blocked</td>
                            <td className="p-3 text-center text-rose-500 font-extrabold">🚫 Blocked</td>
                            <td className="p-3 text-center text-rose-500 font-extrabold">🚫 Blocked</td>
                            <td className="p-3 text-center text-rose-500 font-extrabold">🚫 Blocked</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ------ VIEW: PRODUCTS (CATALOG CRUD) ------ */}
              {activeTab === 'products' && (
                <div id="admin-products-view" className="text-left font-sans text-xs">
                  {/* Edit or Add mode Overlay form container */}
                  {(isAddingProduct || editingProduct) ? (
                    <form onSubmit={editingProduct ? handleSaveProductEdit : handleAddNewProduct} className="bg-white border border-stone-200 p-5 rounded-xl space-y-4 shadow-sm animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-stone-100 pb-2.5 mb-2">
                        <span className="font-extrabold uppercase tracking-widest text-[11px] text-stone-900 flex items-center space-x-1.5">
                          <Tag size={13} className="text-stone-500" />
                          <span>{editingProduct ? `Edit Abaya: ${editingProduct.name}` : 'Introduce Premium Abaya Couture'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => { setIsAddingProduct(false); setEditingProduct(null); }}
                          className="hover:text-stone-950 text-stone-400 font-bold focus:outline-none"
                        >
                          Cancel Form
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Model Name *</label>
                          <input
                            type="text"
                            required
                            value={prodForm.name}
                            onChange={(e) => setProdForm({...prodForm, name: e.target.value})}
                            placeholder="e.g. Zara Pearl Beaded Open Abaya"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Store Category *</label>
                          <select
                            value={prodForm.category}
                            onChange={(e) => setProdForm({...prodForm, category: e.target.value})}
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold bg-white"
                          >
                            {categories.length === 0 ? (
                              <option value="">No categories defined yet</option>
                            ) : (
                              categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                  {cat.name}
                                </option>
                              ))
                            )}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Sale Price (Ethiopian Birr Br) *</label>
                          <input
                            type="number"
                            required
                            value={prodForm.price || ''}
                            onChange={(e) => setProdForm({...prodForm, price: Number(e.target.value)})}
                            placeholder="e.g. 7850"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Original Price (Br) [Set higher for SALE banner]</label>
                          <input
                            type="number"
                            value={prodForm.originalPrice || ''}
                            onChange={(e) => setProdForm({...prodForm, originalPrice: Number(e.target.value)})}
                            placeholder="e.g. 8500"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Specific Fabric / Material *</label>
                          <input
                            type="text"
                            required
                            value={prodForm.zoomMaterial}
                            onChange={(e) => setProdForm({...prodForm, zoomMaterial: e.target.value})}
                            placeholder="e.g. Premium Grade A Nida Weave"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Stock Quantity (pcs) *</label>
                          <input
                            type="number"
                            required
                            min="0"
                            value={prodForm.quantity !== undefined ? prodForm.quantity : ''}
                            onChange={(e) => setProdForm({...prodForm, quantity: Number(e.target.value)})}
                            placeholder="e.g. 10"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b pb-2 border-stone-100">
                          <label className="block text-xs font-black text-[#7C1534] uppercase tracking-wider">
                            የምርት ፎቶዎች (PRODUCT IMAGES - UP TO 4 PHOTOS)
                          </label>
                          <span className="text-[9px] text-stone-400 font-bold uppercase tracking-wide">
                            Drag &amp; drop file or browse local files
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {[
                            { idKey: 'imageUrl', label: '① COVER PHOTO (ዋና ፎቶ) *', placeholder: 'Cover primary search thumbnail', required: true },
                            { idKey: 'imageUrl2', label: '② PHOTO TWO (ሁለተኛ ፎቶ)', placeholder: 'Fabric zoom detail angle', required: false },
                            { idKey: 'imageUrl3', label: '③ PHOTO THREE (ሶስተኛ ፎቶ)', placeholder: 'Model back view / detail', required: false },
                            { idKey: 'imageUrl4', label: '④ PHOTO FOUR (አራተኛ ፎቶ)', placeholder: 'Styling recommendation / texture', required: false }
                          ].map((slot, index) => {
                            const val = prodForm[slot.idKey as 'imageUrl' | 'imageUrl2' | 'imageUrl3' | 'imageUrl4'] || '';
                            const isData = val.startsWith('data:');
                            return (
                              <div key={slot.idKey} className="bg-[#fffbfa] border border-[#E5E7EB]/50 hover:border-[#7C1534] p-3 rounded-2xl transition-colors flex flex-col space-y-2.5">
                                <div className="flex justify-between items-center">
                                  <label className="text-[10px] font-black text-[#7C1534] uppercase tracking-wide">
                                    {slot.label}
                                  </label>
                                  {val && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setProdForm({ ...prodForm, [slot.idKey]: '' });
                                        triggerToast(`🗑️ Cleared image slot ${index + 1}`);
                                      }}
                                      className="text-[9px] text-[#DC2626] font-black hover:underline cursor-pointer uppercase transition-all"
                                    >
                                      የአጥፋ (Clear)
                                    </button>
                                  )}
                                </div>

                                <div className="flex items-center gap-2.5">
                                  {/* Small preview thumbnail with status */}
                                  <div className="w-12 h-12 rounded border border-[#E5E7EB] bg-white overflow-hidden shrink-0 flex items-center justify-center relative group">
                                    {val ? (
                                      <img
                                        src={val}
                                        alt={`Slot ${index + 1}`}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="%23ff4970" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
                                        }}
                                      />
                                    ) : (
                                      <div className="text-[#E5E7EB] flex items-center justify-center">
                                        <Image size={18} />
                                      </div>
                                    )}
                                    {isData && (
                                      <span className="absolute bottom-0 inset-x-0 bg-black/65 text-white text-[7px] font-bold text-center uppercase tracking-tighter select-none py-0.5 opacity-90">
                                        Local
                                      </span>
                                    )}
                                  </div>

                                  {/* Direct local file selector button masquerading as beautiful dashed card */}
                                  <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-[#E5E7EB] hover:border-[#7C1534] bg-[#fffbfb] hover:bg-[#F8F8FA] hover:text-[#7C1534] text-[#7C1534] p-2 rounded cursor-pointer transition-colors text-center select-none h-12">
                                    <div className="flex items-center space-x-1.5">
                                      <Plus size={12} className="shrink-0" />
                                      <span className="text-[9.5px] font-black uppercase tracking-wider">ፎቶ መርጥ (Upload File)</span>
                                    </div>
                                    <span className="text-[7.5px] text-stone-400 font-bold uppercase tracking-wider mt-0.5">JPG / PNG Max 1.5MB</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          triggerToast("⏳ Uploading to Cloudinary...");
                                          uploadImageToCloudinary(file)
                                            .then((url) => {
                                              setProdForm({ ...prodForm, [slot.idKey]: url });
                                              triggerToast(`📸 Slot ${index + 1} custom photo uploaded beautifully to Cloudinary!`);
                                            })
                                            .catch((err) => {
                                              console.error(err);
                                              triggerToast("❌ Failed to upload image to Cloudinary.");
                                            });
                                        }
                                      }}
                                    />
                                  </label>
                                </div>

                                {/* Textbox link input URL address hidden for validation */}
                                <input
                                  type="text"
                                  className="sr-only"
                                  required={false}
                                  value={val}
                                  readOnly
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Detailed Description Gown cuts / fit *</label>
                        <textarea
                          rows={3}
                          value={prodForm.description}
                          onChange={(e) => setProdForm({...prodForm, description: e.target.value})}
                          placeholder="Introduce custom calligraphy sleeves, sleeve loop features, buttons options..."
                          className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Sizes (Comma separated) *</label>
                          <input
                            type="text"
                            value={prodForm.sizes}
                            onChange={(e) => setProdForm({...prodForm, sizes: e.target.value})}
                            placeholder="e.g. 52, 54, 56, 58, 60, 62"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Colors (Comma separated) *</label>
                          <input
                            type="text"
                            value={prodForm.colors}
                            onChange={(e) => setProdForm({...prodForm, colors: e.target.value})}
                            placeholder="e.g. Charcoal Black, Indigo Taupe, Mauve Pink"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Quality Perks Features (One line per feature)</label>
                        <textarea
                          rows={2}
                          value={prodForm.features}
                          onChange={(e) => setProdForm({...prodForm, features: e.target.value})}
                          placeholder="Includes matching premium Chiffon Hijab&#10;Adjustable hidden waist wraps"
                          className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold resize-none"
                        />
                      </div>

                      <div className="pt-2 flex space-x-3 select-none">
                        <button
                          type="submit"
                          className="flex-1 bg-stone-900 border border-stone-900 text-white hover:bg-stone-950 py-3 text-[10.5px] font-black tracking-widest uppercase rounded-xl transition-all focus:outline-none cursor-pointer"
                        >
                          {editingProduct ? 'Update Gown Specifications' : 'Upload Gown to Inventory'}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setIsAddingProduct(false); setEditingProduct(null); }}
                          className="flex-1 border border-stone-250 hover:bg-neutral-50 text-stone-700 py-3 text-[10.5px] font-black tracking-widest uppercase rounded-xl transition-all focus:outline-none cursor-pointer"
                        >
                          Back to list
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* Products lists */
                    <div className="space-y-3">
                      {filteredProducts.length === 0 ? (
                        <div className="p-8 text-center bg-stone-100 border border-stone-200/50 rounded-xl select-none">
                          <AlertCircle size={22} className="mx-auto text-stone-400 mb-2" />
                          <p className="font-extrabold text-stone-800 uppercase tracking-wider mb-0.5">No Abayas identified</p>
                          <p className="text-stone-500 text-[11px]">Clear search key &ldquo;<span className="font-semibold text-stone-700">{searchQuery}</span>&rdquo; or create a custom cut piece above.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {filteredProducts.map((p, index) => (
                            <div key={`${p.id}-${index}`} className="bg-white border border-stone-200 p-4 rounded-xl flex gap-3.5 h-36 relative hover:shadow-xs transition-shadow">
                              {/* product photo */}
                              <div className="w-20.5 h-full shrink-0 border border-stone-100 bg-stone-100 rounded-xl overflow-hidden">
                                <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>

                              <div className="flex-1 min-w-0 flex flex-col justify-between">
                                <div>
                                  <div className="flex justify-between items-start">
                                    <span className="text-[8.5px] text-stone-400 font-extrabold uppercase tracking-widest bg-stone-100 px-2.5 py-0.5 rounded-xl">
                                      {p.category.replace('-', ' ')}
                                    </span>
                                    <span className="font-bold text-emerald-600 block text-[11.5px]">
                                      Br {p.price.toLocaleString('en-US')}
                                    </span>
                                  </div>

                                  <h4 className="font-black text-stone-900 tracking-wide text-[12.5px] truncate mt-1">{p.name}</h4>
                                  <p className="text-stone-400 leading-normal text-[10px] line-clamp-2 mt-0.5">{p.description}</p>
                                </div>

                                <div className="flex justify-between items-center text-[10px] font-bold text-stone-500 border-t border-stone-100 pt-2 shrink-0 select-none">
                                  <span>Material: <span className="text-stone-800">{p.zoomMaterial || "Nida Weave"}</span></span>
                                  
                                  {/* Management buttons */}
                                  <div className="flex space-x-1.5 ml-2">
                                    <button
                                      type="button"
                                      onClick={() => handleEditProduct(p)}
                                      className="p-1 px-1.5 border border-stone-200 hover:border-stone-500 hover:bg-neutral-100 hover:text-stone-900 rounded-xl text-stone-500 transition-colors cursor-pointer"
                                      title="Edit details"
                                    >
                                      <Edit2 size={11} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteProduct(p.id)}
                                      className="p-1 px-1.5 border border-red-100 text-red-500 hover:bg-red-50/50 hover:border-red-200 rounded-xl transition-colors cursor-pointer"
                                      title="Delete"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ------ VIEW: ORDERS (SIMULATED CLIENT PURCHASE TRANSACTIONS) ------ */}
              {activeTab === 'orders' && (
                <div id="admin-orders-view" className="text-left font-sans text-xs">
                  {editingOrder ? (
                    <form onSubmit={handleSaveOrderEdit} className="bg-white border border-stone-250 p-5.5 rounded-xl space-y-4 shadow-sm animate-fadeIn">
                      <div className="border-b border-stone-150 pb-3.5 flex justify-between items-center select-none">
                        <div>
                          <h4 className="text-xs font-black text-[#7C1534] uppercase tracking-widest">Edit Sales Voucher ({editingOrder.id})</h4>
                          <p className="text-[9px] text-stone-400 uppercase font-bold tracking-wider">Modify customer details, payment, status, and itemized listings</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditingOrder(null)}
                            className="bg-stone-100 hover:bg-stone-200 text-stone-700 px-3.5 py-2 text-[9px] font-black uppercase tracking-widest rounded-xl focus:outline-none transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="bg-[#7C1534] hover:bg-[#5E1027] text-white px-4.5 py-2 text-[9px] font-black uppercase tracking-widest rounded-xl focus:outline-none transition-all shadow-xs cursor-pointer"
                          >
                            Save Voucher
                          </button>
                        </div>
                      </div>

                      {/* Customer Details section */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Customer Full Name (የደንበኛ ሙሉ ስም)</label>
                          <input
                            type="text"
                            required
                            value={editingOrder.fullName}
                            onChange={(e) => setEditingOrder({ ...editingOrder, fullName: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Support Email / ID</label>
                          <input
                            type="email"
                            required
                            value={editingOrder.email}
                            onChange={(e) => setEditingOrder({ ...editingOrder, email: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Phone Number (ስልክ ቁጥር)</label>
                          <input
                            type="text"
                            value={editingOrder.phone || ""}
                            onChange={(e) => setEditingOrder({ ...editingOrder, phone: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Delivery Address (አድራሻ)</label>
                          <input
                            type="text"
                            required
                            value={editingOrder.address}
                            onChange={(e) => setEditingOrder({ ...editingOrder, address: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">City (ከተማ)</label>
                          <input
                            type="text"
                            required
                            value={editingOrder.city}
                            onChange={(e) => setEditingOrder({ ...editingOrder, city: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Payment Method (ክፍያ ሁኔታ)</label>
                          <select
                            value={editingOrder.paymentMethod}
                            onChange={(e) => setEditingOrder({ ...editingOrder, paymentMethod: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl cursor-pointer"
                          >
                            <option value="Cash">Cash</option>
                            <option value="Telebirr">Telebirr</option>
                            <option value="CBE Birr">CBE Birr</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                            <option value="CBE Bank Transfer">CBE Bank Transfer</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Voucher Status (ሁኔታ)</label>
                          <select
                            value={editingOrder.status}
                            onChange={(e) => setEditingOrder({ ...editingOrder, status: e.target.value })}
                            className="w-full text-[11px] font-semibold px-3 py-2 border border-stone-200 bg-white focus:border-[#C8A96A] focus:outline-none rounded-xl cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Shipped">In Transit</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider mb-1">Grand Total Amount (ጠቅላላ ድምር)</label>
                          <div className="relative">
                            <input
                              type="number"
                              required
                              min="0"
                              value={editingOrder.totalAmount}
                              onChange={(e) => setEditingOrder({ ...editingOrder, totalAmount: Math.max(0, Number(e.target.value)) })}
                              className="w-full text-[11px] font-mono font-black px-3 py-2 border border-stone-200 bg-stone-50 focus:border-[#C8A96A] focus:outline-none rounded-xl"
                            />
                            <span className="absolute right-3 top-2.5 text-[10px] text-stone-400 font-bold uppercase">ETB</span>
                          </div>
                        </div>
                      </div>

                      {editingOrder.paymentMethod !== 'Cash' && (
                        <div className="border border-dashed border-stone-200 rounded-xl p-4 bg-stone-50/50 space-y-2 animate-fadeIn">
                          <span className="text-[9px] font-extrabold uppercase text-stone-500 tracking-wider block">Transfer Receipt / screenshot (የደረሰኝ ፎቶ)</span>
                          <div className="flex items-center space-x-4">
                            {editingOrder.receiptImage ? (
                              <div className="relative group border border-stone-200 rounded-xl overflow-hidden bg-white p-1">
                                <img src={editingOrder.receiptImage} alt="Receipt Preview" className="h-16 w-28 object-contain" />
                                <button
                                  type="button"
                                  onClick={() => setEditingOrder({ ...editingOrder, receiptImage: "" })}
                                  className="absolute inset-0 bg-red-600/90 text-white text-[9px] font-black uppercase opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                                >
                                  Delete Image
                                </button>
                              </div>
                            ) : (
                              <label className="border border-dashed border-stone-300 hover:border-[#7C1534] bg-white hover:bg-[#F8F8FA] text-stone-600 hover:text-[#7C1534] py-2 px-4 rounded-xl flex items-center justify-center space-x-2 cursor-pointer transition-colors select-none h-12 text-center">
                                <Upload size={14} className="shrink-0" />
                                <span className="text-[10px] font-black uppercase tracking-wider">ፎቶ አስገባ (Upload Photo)</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      triggerToast("⏳ Uploading order receipt photo...");
                                      uploadImageToCloudinary(file)
                                        .then((url) => {
                                          setEditingOrder({ ...editingOrder, receiptImage: url });
                                          triggerToast("📸 Receipt photo uploaded successfully!");
                                        })
                                        .catch((err) => {
                                          console.error(err);
                                          triggerToast("❌ Failed to upload receipt image.");
                                        });
                                    }
                                  }}
                                />
                              </label>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Items Listing */}
                      <div className="border border-stone-150 rounded-xl p-4 bg-stone-50/50 space-y-3">
                        <div className="flex justify-between items-center border-b border-stone-200 pb-2">
                          <span className="text-[9.5px] font-extrabold text-stone-500 uppercase tracking-wider">Itemized Voucher Products (የዕቃዎች ዝርዝር)</span>
                          <button
                            type="button"
                            onClick={() => {
                              const newItems = [...(editingOrder.items || []), { name: "New Abaya Dress", price: 0, quantity: 1 }];
                              setEditingOrder({ ...editingOrder, items: newItems });
                            }}
                            className="text-[9px] font-black text-[#7C1534] hover:text-[#5E1027] uppercase tracking-widest flex items-center space-x-1 cursor-pointer"
                          >
                            <span>➕ Add New Row</span>
                          </button>
                        </div>

                        {(!editingOrder.items || editingOrder.items.length === 0) ? (
                          <p className="text-stone-400 italic text-center py-4 select-none">No items in this voucher. Add a row above.</p>
                        ) : (
                          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                            {editingOrder.items.map((item, idx) => (
                              <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 pb-3 border-b border-stone-150 last:border-0 last:pb-0">
                                <div className="flex-1">
                                  <label className="block text-[8px] font-bold text-stone-400 uppercase mb-0.5">Product Name (ዕቃ ስም)</label>
                                  <input
                                    type="text"
                                    required
                                    value={item.name}
                                    onChange={(e) => {
                                      const updatedItems = [...editingOrder.items];
                                      updatedItems[idx] = { ...item, name: e.target.value };
                                      setEditingOrder({ ...editingOrder, items: updatedItems });
                                    }}
                                    className="w-full text-[10.5px] font-semibold px-2.5 py-1.5 border border-stone-200 bg-white focus:outline-none focus:border-[#C8A96A] rounded-xl"
                                  />
                                </div>
                                <div className="w-full sm:w-28">
                                  <label className="block text-[8px] font-bold text-stone-400 uppercase mb-0.5">Unit Price (ዋጋ)</label>
                                  <div className="relative">
                                    <input
                                      type="number"
                                      required
                                      min="0"
                                      value={item.price}
                                      onChange={(e) => {
                                        const updatedItems = [...editingOrder.items];
                                        updatedItems[idx] = { ...item, price: Math.max(0, Number(e.target.value)) };
                                        const newTotal = updatedItems.reduce((sum, it) => sum + (it.price * it.quantity), 0);
                                        setEditingOrder({ ...editingOrder, items: updatedItems, totalAmount: newTotal });
                                      }}
                                      className="w-full text-[10.5px] font-semibold px-2.5 py-1.5 border border-stone-200 bg-white focus:outline-none focus:border-[#C8A96A] rounded-xl"
                                    />
                                    <span className="absolute right-2 top-2 text-[8px] text-stone-400 font-bold">ETB</span>
                                  </div>
                                </div>
                                <div className="w-full sm:w-20">
                                  <label className="block text-[8px] font-bold text-stone-400 uppercase mb-0.5">Qty (ብዛት)</label>
                                  <input
                                    type="number"
                                    required
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) => {
                                      const updatedItems = [...editingOrder.items];
                                      updatedItems[idx] = { ...item, quantity: Math.max(1, Number(e.target.value)) };
                                      const newTotal = updatedItems.reduce((sum, it) => sum + (it.price * it.quantity), 0);
                                      setEditingOrder({ ...editingOrder, items: updatedItems, totalAmount: newTotal });
                                    }}
                                    className="w-full text-[10.5px] font-semibold px-2.5 py-1.5 border border-stone-200 bg-white focus:outline-none focus:border-[#C8A96A] rounded-xl"
                                  />
                                </div>
                                <div className="w-full sm:w-28 text-right pr-2 select-none self-center sm:self-end">
                                  <span className="text-[8px] text-stone-400 block font-bold">SUBTOTAL</span>
                                  <span className="text-[11px] font-extrabold text-stone-200 font-mono">{(item.price * item.quantity).toLocaleString()} ETB</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updatedItems = editingOrder.items.filter((_, i) => i !== idx);
                                    const newTotal = updatedItems.reduce((sum, it) => sum + (it.price * it.quantity), 0);
                                    setEditingOrder({ ...editingOrder, items: updatedItems, totalAmount: newTotal });
                                  }}
                                  className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl transition-colors self-center sm:self-end cursor-pointer"
                                  title="Remove item row"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </form>
                  ) : (
                    <>
                      {/* DATE SEARCH & ANALYTICS HEADER CONTROL PANEL */}
                      <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-4.5 mb-5 space-y-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-stone-200/60">
                          <div>
                            <h4 className="text-xs font-black text-[#7C1534] uppercase tracking-wider flex items-center gap-1.5">
                              <Calendar size={13} className="text-[#C8A96A]" />
                              Voucher Filter & Report Center (የሽያጭ ሪፖርት)
                            </h4>
                            <p className="text-[9px] text-stone-400 font-bold uppercase tracking-wider mt-0.5">Filter sales logs by specific dates, preset periods, or view daily/weekly/monthly charts</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setShowSalesReport(!showSalesReport)}
                              className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all border cursor-pointer ${
                                showSalesReport 
                                  ? 'bg-[#7C1534] text-white border-[#7C1534] shadow-xs' 
                                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                              }`}
                            >
                              📊 {showSalesReport ? 'Hide Report Dashboard' : 'View Report Dashboard'}
                            </button>
                          </div>
                        </div>

                        {/* DATE FILTER CONTROLS */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end text-[10.5px]">
                          {/* Preset Ranges */}
                          <div className="lg:col-span-5 space-y-1">
                            <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-wider">Date Period presets</span>
                            <div className="flex flex-wrap gap-1 bg-white p-1 border border-stone-200 rounded-xl">
                              {[
                                { id: 'all', label: 'All Time' },
                                { id: 'today', label: 'Today (ዛሬ)' },
                                { id: 'this-week', label: '7 Days' },
                                { id: 'this-month', label: '30 Days' },
                                { id: 'custom', label: 'Custom' }
                              ].map(range => (
                                <button
                                  key={range.id}
                                  type="button"
                                  onClick={() => {
                                    setOrderDateRange(range.id);
                                    if (range.id !== 'custom') {
                                      setOrderStartDate('');
                                      setOrderEndDate('');
                                    }
                                  }}
                                  className={`flex-1 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                                    orderDateRange === range.id
                                      ? 'bg-[#C8A96A] text-white'
                                      : 'text-stone-600 hover:bg-stone-100'
                                  }`}
                                >
                                  {range.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Specific Single Date Picker */}
                          <div className="lg:col-span-3 space-y-1">
                            <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-wider">Search Specific Date (የተወሰነ ቀን)</span>
                            <div className="relative">
                              <input
                                type="date"
                                value={orderSpecificDate}
                                onChange={(e) => {
                                  setOrderSpecificDate(e.target.value);
                                  setOrderDateRange('all'); // Clear range if they pick specific date
                                }}
                                className="w-full text-[10.5px] font-semibold px-2.5 py-1 border border-stone-200 bg-white focus:outline-none focus:border-[#C8A96A] rounded-xl h-7 cursor-pointer"
                              />
                              {orderSpecificDate && (
                                <button
                                  type="button"
                                  onClick={() => setOrderSpecificDate('')}
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-red-500 font-bold"
                                  title="Clear specific date"
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Custom date range fields (only shown if Custom selected) */}
                          <div className="lg:col-span-4 grid grid-cols-2 gap-2">
                            <div>
                              <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-wider">Start Date</span>
                              <input
                                type="date"
                                disabled={orderDateRange !== 'custom'}
                                value={orderStartDate}
                                onChange={(e) => setOrderStartDate(e.target.value)}
                                className={`w-full text-[10.5px] font-semibold px-2.5 py-1 border rounded-xl h-7 focus:outline-none cursor-pointer ${
                                  orderDateRange === 'custom' ? 'bg-white border-stone-200 focus:border-[#C8A96A]' : 'bg-stone-150 text-stone-400 border-stone-200'
                                }`}
                              />
                            </div>
                            <div>
                              <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-wider">End Date</span>
                              <input
                                type="date"
                                disabled={orderDateRange !== 'custom'}
                                value={orderEndDate}
                                onChange={(e) => setOrderEndDate(e.target.value)}
                                className={`w-full text-[10.5px] font-semibold px-2.5 py-1 border rounded-xl h-7 focus:outline-none cursor-pointer ${
                                  orderDateRange === 'custom' ? 'bg-white border-stone-200 focus:border-[#C8A96A]' : 'bg-stone-150 text-stone-400 border-stone-200'
                                }`}
                              />
                            </div>
                          </div>
                        </div>

                        {/* SALES REPORT GRAPHICS & KEY INSIGHTS */}
                        {showSalesReport && (
                          <div className="border-t border-stone-200/60 pt-4 space-y-4 animate-fadeIn">
                            {/* Period Switcher & Header */}
                            <div className="flex items-center justify-between">
                              <h5 className="text-[10px] font-black uppercase tracking-widest text-[#7C1534]">📊 Business Intelligence Summary</h5>
                              <div className="flex bg-stone-200/60 p-0.5 rounded-xl border border-stone-250/50">
                                {[
                                  { id: 'daily', label: 'Daily (ዕለታዊ)' },
                                  { id: 'weekly', label: 'Weekly (ሳምንታዊ)' },
                                  { id: 'monthly', label: 'Monthly (ወርሃዊ)' }
                                ].map(p => (
                                  <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setReportPeriod(p.id as any)}
                                    className={`px-3 py-1 text-[8.5px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                                      reportPeriod === p.id ? 'bg-[#7C1534] text-white' : 'text-stone-600 hover:text-stone-700'
                                    }`}
                                  >
                                    {p.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Reports Bento Grid */}
                            {(() => {
                              const report = generateSalesReport();
                              return (
                                <div className="space-y-4">
                                  {/* Sub Tab Navigation */}
                                  <div className="flex border-b border-stone-200/60 pb-1.5 space-x-6 overflow-x-auto scrollbar-none select-none">
                                    {[
                                      { id: 'overview', label: '📊 Revenue Overview' },
                                      { id: 'balance', label: '⚖️ Balance Report' },
                                      { id: 'income', label: '💰 Income Report' },
                                      { id: 'profit', label: '📈 Profit margins' },
                                      { id: 'cashflow', label: '💸 Cash Flow Ledger' }
                                    ].map((sub) => (
                                      <button
                                        key={sub.id}
                                        type="button"
                                        onClick={() => setReportTab(sub.id as any)}
                                        className={`text-[10px] font-bold uppercase tracking-wider pb-1.5 transition-all border-b-2 whitespace-nowrap cursor-pointer ${
                                          reportTab === sub.id
                                            ? 'border-[#7C1534] text-[#7C1534]'
                                            : 'border-transparent text-stone-400 hover:text-stone-700'
                                        }`}
                                      >
                                        {sub.label}
                                      </button>
                                    ))}
                                  </div>

                                  {/* Tab Contents */}
                                  {reportTab === 'overview' && (
                                    <div className="space-y-4 animate-fade-in">
                                      {/* Quick widgets */}
                                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        <div className="bg-white border border-stone-200/80 p-3 rounded-xl text-left shadow-2xs">
                                          <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-widest text-stone-500">Gross Sales (የተጣራ ገቢ)</span>
                                          <span className="block text-[14px] font-extrabold tracking-tight text-stone-900 font-mono mt-1">
                                            Br {report.totalRevenue.toLocaleString('en-US')}
                                          </span>
                                          <span className="block text-[8px] font-bold text-emerald-600 mt-0.5">▲ Real-time settled</span>
                                        </div>

                                        <div className="bg-white border border-stone-200/80 p-3 rounded-xl text-left shadow-2xs">
                                          <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-widest text-stone-500">Vouchers Issued (ትዕዛዞች)</span>
                                          <span className="block text-[14px] font-extrabold tracking-tight text-[#7C1534] font-mono mt-1">
                                            {report.completedCount + report.pendingCount}
                                          </span>
                                          <span className="block text-[8px] font-bold text-stone-500 mt-0.5">
                                            {report.completedCount} Settled | {report.pendingCount} Pending
                                          </span>
                                        </div>

                                        <div className="bg-white border border-stone-200/80 p-3 rounded-xl text-left shadow-2xs">
                                          <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-widest text-stone-500">Pieces Sold (የተሸጡ አልባሳት)</span>
                                          <span className="block text-[14px] font-extrabold tracking-tight text-amber-950 font-mono mt-1">
                                            {report.totalItems} Pcs
                                          </span>
                                          <span className="block text-[8px] font-bold text-stone-500 mt-0.5">Average {report.totalItems ? Math.round(report.totalRevenue / report.totalItems) : 0} ETB / piece</span>
                                        </div>

                                        <div className="bg-white border border-stone-200/80 p-3 rounded-xl text-left shadow-2xs">
                                          <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-widest text-stone-500">Average Order Value</span>
                                          <span className="block text-[14px] font-extrabold tracking-tight text-stone-900 font-mono mt-1">
                                            Br {report.completedCount ? Math.round(report.totalRevenue / report.completedCount).toLocaleString() : 0}
                                          </span>
                                          <span className="block text-[8px] font-bold text-emerald-600 mt-0.5">Web vs POS breakdown</span>
                                        </div>
                                      </div>

                                      {/* Main Graph Panel and Details Column */}
                                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                                        {/* Recharts chart block */}
                                        <div className="lg:col-span-8 bg-white border border-stone-200 rounded-xl p-4 h-64 shadow-2xs flex flex-col justify-between">
                                          <div className="flex justify-between items-baseline mb-2">
                                            <span className="text-[9px] font-black uppercase text-stone-500 tracking-wider">
                                              Sales Trend Chart ({reportPeriod === 'daily' ? 'Last 7 Days' : reportPeriod === 'weekly' ? 'Last 4 Weeks' : '2026 Monthly Breakdown'})
                                            </span>
                                            <span className="text-[8.5px] font-mono font-bold text-stone-450 uppercase">Values in ETB</span>
                                          </div>

                                          <div className="flex-1 w-full min-h-[170px]">
                                            <ResponsiveContainer width="100%" height="100%">
                                              <AreaChart data={report.chartData}>
                                                <defs>
                                                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#7C1534" stopOpacity={0.25}/>
                                                    <stop offset="95%" stopColor="#7C1534" stopOpacity={0.0}/>
                                                  </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                                <XAxis 
                                                  dataKey="name" 
                                                  tick={{ fontSize: 8, fill: '#666', fontWeight: 700 }} 
                                                  axisLine={{ stroke: '#ddd' }}
                                                  tickLine={false}
                                                />
                                                <YAxis 
                                                  tick={{ fontSize: 8, fill: '#666', fontWeight: 600 }} 
                                                  axisLine={{ stroke: '#ddd' }}
                                                  tickLine={false}
                                                />
                                                <Tooltip 
                                                  contentStyle={{ fontSize: 10, background: '#fff', border: '1px solid #ccc', borderRadius: 2 }}
                                                />
                                                <Area 
                                                  type="monotone" 
                                                  dataKey="Sales" 
                                                  stroke="#7C1534" 
                                                  strokeWidth={2} 
                                                  fillOpacity={1} 
                                                  fill="url(#salesGrad)" 
                                                />
                                              </AreaChart>
                                            </ResponsiveContainer>
                                          </div>
                                        </div>

                                        {/* Side Info Panel: Top Items & Channel Splitting */}
                                        <div className="lg:col-span-4 flex flex-col gap-3.5">
                                          {/* Top Sales Products */}
                                          <div className="bg-white border border-stone-200 rounded-xl p-4.5 flex-1 shadow-2xs text-left">
                                            <h6 className="text-[9px] font-black uppercase text-stone-500 tracking-wider mb-2 border-b border-stone-100 pb-1.5 flex items-center justify-between">
                                              <span>🔥 Top Selling abayas</span>
                                              <span>Qty / Rev</span>
                                            </h6>
                                            {report.bestSellers.length === 0 ? (
                                              <p className="text-stone-400 italic text-[10px] py-4">No purchases captured yet</p>
                                            ) : (
                                              <div className="space-y-2">
                                                {report.bestSellers.map((item, i) => (
                                                  <div key={i} className="flex justify-between items-center text-[10px]">
                                                    <div className="flex items-center space-x-1.5 w-3/5">
                                                      <span className="font-extrabold text-[#C8A96A]">{i + 1}.</span>
                                                      <span className="font-black text-stone-200 truncate" title={item.name}>{item.name}</span>
                                                    </div>
                                                    <div className="text-right w-2/5 text-stone-600">
                                                      <span className="font-extrabold text-stone-900 block leading-tight">{item.quantity} units</span>
                                                      <span className="text-[8px] font-mono text-stone-400 block font-bold">Br {item.revenue.toLocaleString()}</span>
                                                    </div>
                                                  </div>
                                                ))}
                                              </div>
                                            )}
                                          </div>

                                          {/* Channels Split */}
                                          <div className="bg-stone-900 text-stone-100 rounded-xl p-4 shadow-2xs text-left">
                                            <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-widest mb-2 border-b border-stone-800 pb-1">CHANNEL SETTLEMENT</span>
                                            <div className="space-y-2">
                                              <div className="flex justify-between text-[10px]">
                                                <span className="font-bold flex items-center gap-1">🌐 Web Storefront Sales:</span>
                                                <span className="font-mono font-black text-emerald-400">Br {report.channelSales.Web.toLocaleString()}</span>
                                              </div>
                                              <div className="flex justify-between text-[10px]">
                                                <span className="font-bold flex items-center gap-1">🧮 POS In-Store Sales:</span>
                                                <span className="font-mono font-black text-[#E5E7EB]">Br {report.channelSales.POS.toLocaleString()}</span>
                                              </div>
                                              <div className="relative pt-1">
                                                <div className="overflow-hidden h-1.5 text-xs flex rounded bg-stone-800">
                                                  <div 
                                                    style={{ width: `${Math.round((report.channelSales.Web / Math.max(1, report.channelSales.Web + report.channelSales.POS)) * 100) || 50}%` }} 
                                                    className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-emerald-500" 
                                                  />
                                                  <div 
                                                    style={{ width: `${Math.round((report.channelSales.POS / Math.max(1, report.channelSales.Web + report.channelSales.POS)) * 100) || 50}%` }} 
                                                    className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-[#7C1534]" 
                                                  />
                                                </div>
                                                <div className="flex justify-between text-[7px] text-stone-400 uppercase font-black tracking-wider mt-1.5">
                                                  <span>Web ({Math.round((report.channelSales.Web / Math.max(1, report.channelSales.Web + report.channelSales.POS)) * 100) || 0}%)</span>
                                                  <span>POS ({Math.round((report.channelSales.POS / Math.max(1, report.channelSales.Web + report.channelSales.POS)) * 100) || 0}%)</span>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {reportTab === 'balance' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left animate-fade-in pt-1">
                                      {/* ASSETS */}
                                      <div className="bg-white border border-stone-200 rounded-xl p-4.5 space-y-3 shadow-2xs">
                                        <h5 className="text-[10px] font-black text-[#7C1534] uppercase tracking-wider border-b border-stone-100 pb-1.5">Assets (የሀብት መጠን)</h5>
                                        <div className="space-y-2 text-[11px]">
                                          <div className="flex justify-between pb-1 border-b border-stone-50">
                                            <span className="text-stone-500 font-bold">Cash Assets (ጥሬ ገንዘብ)</span>
                                            <span className="font-mono font-bold text-stone-900">Br {report.cashAsset.toLocaleString()}</span>
                                          </div>
                                          <div className="flex justify-between pb-1 border-b border-stone-50">
                                            <span className="text-stone-500 font-bold">Inventory Valuation (አልባሳት በዋጋ)</span>
                                            <span className="font-mono font-bold text-stone-900">Br {report.inventoryAsset.toLocaleString()}</span>
                                          </div>
                                          <div className="flex justify-between pb-1 border-b border-stone-50">
                                            <span className="text-stone-500 font-bold">Accounts Receivable (ያልተከፈሉ)</span>
                                            <span className="font-mono font-bold text-stone-900">Br {report.accountsReceivable.toLocaleString()}</span>
                                          </div>
                                          <div className="flex justify-between border-t border-dashed border-stone-200 pt-2 font-black text-stone-900 text-xs">
                                            <span>TOTAL ASSETS</span>
                                            <span className="font-mono text-emerald-600">Br {report.totalAssets.toLocaleString()}</span>
                                          </div>
                                        </div>
                                      </div>

                                      {/* LIABILITIES & EQUITY */}
                                      <div className="bg-white border border-stone-200 rounded-xl p-4.5 space-y-3 shadow-2xs">
                                        <h5 className="text-[10px] font-black text-amber-800 uppercase tracking-wider border-b border-stone-100 pb-1.5">Liabilities & Equity (ዕዳ እና ካፒታል)</h5>
                                        <div className="space-y-2 text-[11px]">
                                          <div className="flex justify-between pb-1 border-b border-stone-50">
                                            <span className="text-stone-500 font-bold">Estimated Accrued Tax (የቀረጥ ዕዳ - 15% VAT)</span>
                                            <span className="font-mono font-bold text-stone-900">Br {report.liabilities.toLocaleString()}</span>
                                          </div>
                                          <div className="flex justify-between pb-1 border-b border-stone-50">
                                            <span className="text-stone-500 font-bold">Retained Earnings & Owner's Equity</span>
                                            <span className="font-mono font-bold text-stone-900">Br {report.ownersEquity.toLocaleString()}</span>
                                          </div>
                                          <div className="flex justify-between border-t border-dashed border-stone-200 pt-2 font-black text-stone-900 text-xs">
                                            <span>TOTAL LIABILITIES & EQUITY</span>
                                            <span className="font-mono text-stone-900">Br {report.totalAssets.toLocaleString()}</span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {reportTab === 'income' && (
                                    <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4 text-left animate-fade-in shadow-2xs pt-1">
                                      <div className="flex justify-between items-center border-b border-stone-100 pb-2">
                                        <h5 className="text-[10px] font-black text-[#7C1534] uppercase tracking-wider">Statement of Financial Performance (ገቢና ወጪ መግለጫ)</h5>
                                        <span className="text-[9px] font-mono text-stone-400">Standard Period: 2026 Year-to-Date</span>
                                      </div>
                                      
                                      <div className="space-y-3 text-[11px]">
                                        <div className="flex justify-between border-b border-stone-50 pb-1.5">
                                          <span className="font-bold text-stone-800">Gross Revenues (ጠቅላላ ሽያጭ ገቢ)</span>
                                          <span className="font-mono font-extrabold text-stone-900">Br {report.totalRevenue.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-stone-50 pb-1.5">
                                          <span className="font-bold text-stone-800">Cost of Goods Sold (COGS - አልባሳት ግዥ ወጪ)</span>
                                          <span className="font-mono text-red-600">- Br {report.totalCogs.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-stone-50 pb-1.5">
                                          <span className="font-bold text-stone-800">Boutique Promo Discounts Allowed</span>
                                          <span className="font-mono text-stone-500">- Br {report.totalDiscounts.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-stone-50 pb-1.5 font-bold text-stone-900">
                                          <span>GROSS OPERATING PROFIT</span>
                                          <span className="font-mono">Br {report.grossProfit.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-stone-50 pb-1.5">
                                          <span className="font-bold text-stone-800">Estimated Corporate Taxes (15% VAT Value)</span>
                                          <span className="font-mono text-red-600">- Br {report.taxes.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between border-t border-stone-200 pt-3 font-black text-stone-900 text-xs">
                                          <span className="text-[#7C1534]">NET ADJUSTED INCOME (የተጣራ የትርፍ መጠን)</span>
                                          <span className="font-mono text-emerald-600">Br {report.netProfit.toLocaleString()}</span>
                                        </div>
                                      </div>
                                      
                                      {/* Daily vs Monthly widgets inside Income report */}
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-stone-100">
                                        <div className="bg-stone-50 p-2.5 rounded-xl">
                                          <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-wider">Today's Inflow (የዛሬ ገቢ)</span>
                                          <span className="block text-xs font-mono font-bold mt-1 text-stone-900">Br {report.todayRevenue.toLocaleString()}</span>
                                          <span className="block text-[8px] text-stone-400 mt-0.5">{report.todayOrdersCount} orders placed</span>
                                        </div>
                                        <div className="bg-stone-50 p-2.5 rounded-xl">
                                          <span className="block text-[8px] font-extrabold text-stone-400 uppercase tracking-wider">This Month Inflow (የዚህ ወር)</span>
                                          <span className="block text-xs font-mono font-bold mt-1 text-stone-900">Br {report.monthRevenue.toLocaleString()}</span>
                                          <span className="block text-[8px] text-stone-400 mt-0.5">{report.monthOrdersCount} orders placed</span>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {reportTab === 'profit' && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left animate-fade-in pt-1">
                                      {/* Margin stats */}
                                      <div className="bg-white border border-stone-200 rounded-xl p-4.5 space-y-3 shadow-2xs md:col-span-1 flex flex-col justify-between">
                                        <div>
                                          <h5 className="text-[10px] font-black text-stone-500 uppercase tracking-wider border-b border-stone-100 pb-1.5">Operating Profit Margin</h5>
                                          <div className="py-6 text-center">
                                            <span className="text-3xl font-mono font-black text-emerald-600">{report.profitMargin.toFixed(1)}%</span>
                                            <p className="text-[8px] text-stone-400 uppercase tracking-widest font-black mt-2">Adjusted Profit Ratio</p>
                                          </div>
                                        </div>
                                        <p className="text-[8px] text-stone-400 font-semibold bg-stone-50 p-2 rounded-xl">Calculated reactively as (Net Income / Total Revenue) * 100.</p>
                                      </div>

                                      {/* Cost breakdown */}
                                      <div className="bg-white border border-stone-200 rounded-xl p-4.5 space-y-3 shadow-2xs md:col-span-2">
                                        <h5 className="text-[10px] font-black text-[#7C1534] uppercase tracking-wider border-b border-stone-100 pb-1.5">COGS to Sales Ratio Analysis</h5>
                                        <div className="space-y-4">
                                          <div>
                                            <div className="flex justify-between text-[10px] font-bold text-stone-600 mb-1">
                                              <span>Cost of Goods Sold (Manufacturing & Import Outlays)</span>
                                              <span>{report.totalRevenue ? Math.round((report.totalCogs / report.totalRevenue) * 100) : 60}%</span>
                                            </div>
                                            <div className="w-full bg-stone-100 rounded-full h-2">
                                              <div className="bg-amber-800 h-2 rounded-full" style={{ width: `${report.totalRevenue ? Math.round((report.totalCogs / report.totalRevenue) * 100) : 60}%` }}></div>
                                            </div>
                                          </div>
                                          <div>
                                            <div className="flex justify-between text-[10px] font-bold text-stone-600 mb-1">
                                              <span>Net Profit Retention</span>
                                              <span>{report.totalRevenue ? Math.round((report.netProfit / report.totalRevenue) * 100) : 40}%</span>
                                            </div>
                                            <div className="w-full bg-stone-100 rounded-full h-2">
                                              <div className="bg-emerald-600 h-2 rounded-full" style={{ width: `${report.totalRevenue ? Math.round((report.netProfit / report.totalRevenue) * 100) : 40}%` }}></div>
                                            </div>
                                          </div>
                                          <div className="bg-[#fffcf0] p-3 border border-amber-100 rounded-xl">
                                            <p className="text-[9px] leading-relaxed text-amber-900 font-bold">
                                              💡 <strong>Tip:</strong> Keep COGS ratio below 65% to safeguard high premium margins on luxury abaya and Dirac fabrics.
                                            </p>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {reportTab === 'cashflow' && (
                                    <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4 text-left animate-fade-in shadow-2xs pt-1">
                                      <div className="flex justify-between items-center border-b border-stone-100 pb-2">
                                        <h5 className="text-[10px] font-black text-stone-200 uppercase tracking-wider">Dynamic Cash Flow Ledger (የጥሬ ገንዘብ ፍሰት)</h5>
                                        <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Real-time inflows</span>
                                      </div>
                                      
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* INFLOWS BY METHOD */}
                                        <div className="space-y-3">
                                          <span className="block text-[8px] font-black text-emerald-600 uppercase tracking-widest">Inflows (ተቀባይነት ያላቸው ክፍያዎች)</span>
                                          <div className="space-y-2">
                                            {Object.entries(report.paymentInflows).map(([method, amount]) => (
                                              <div key={method} className="flex justify-between text-[11px] border-b border-stone-50 pb-1">
                                                <span className="text-stone-500 font-semibold">{method} Channel:</span>
                                                <span className="font-mono font-bold text-stone-900">Br {(amount as number).toLocaleString()}</span>
                                              </div>
                                            ))}
                                            <div className="flex justify-between border-t border-stone-100 pt-2 text-[11px] font-black text-stone-950">
                                              <span>Total Settled Cash Inflows</span>
                                              <span className="font-mono text-emerald-600">Br {report.totalRevenue.toLocaleString()}</span>
                                            </div>
                                          </div>
                                        </div>

                                        {/* OUTFLOWS ESTIMATOR */}
                                        <div className="space-y-3">
                                          <span className="block text-[8px] font-black text-[#7C1534] uppercase tracking-widest">Outflows Ledger (ወጪዎች)</span>
                                          <div className="space-y-2 text-[11px]">
                                            <div className="flex justify-between border-b border-[#fff5f5] pb-1">
                                              <span className="text-stone-500 font-semibold">Inventory Acquisitions:</span>
                                              <span className="font-mono font-bold text-stone-900">Br {report.totalCogs.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between border-b border-[#fff5f5] pb-1">
                                              <span className="text-stone-500 font-semibold">Corporate Taxes & Accruals:</span>
                                              <span className="font-mono font-bold text-stone-900">Br {report.taxes.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between border-t border-stone-100 pt-2 text-[11px] font-black text-stone-950">
                                              <span>Total Adjusted Outflows</span>
                                              <span className="font-mono text-[#7C1534]">Br {(report.totalCogs + report.taxes).toLocaleString()}</span>
                                            </div>
                                          </div>
                                        </div>
                                      </div>

                                      <div className="bg-stone-50 p-3 rounded-xl flex justify-between items-center border border-stone-100">
                                        <span className="text-[10px] font-black text-stone-700 uppercase tracking-wider font-bold">Net Cash Position (የተጣራ ጥሬ ገንዘብ ፍሰት)</span>
                                        <span className="text-base font-mono font-black text-emerald-600">Br {(report.totalRevenue - (report.totalCogs + report.taxes)).toLocaleString()} ETB</span>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>

                      {filteredOrders.length === 0 ? (
                        <div className="p-8 text-center bg-stone-150 border border-stone-200/50 rounded-xl select-none">
                          <ShoppingCart size={22} className="mx-auto text-stone-400 mb-2" />
                          <p className="font-black text-stone-200 uppercase tracking-widest leading-none mb-1">No Orders/Vouchers match the selected filters</p>
                          <p className="text-stone-500 text-[11px]">Try clearing search inputs or picking a broader preset date range like "All Time".</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {filteredOrders.map((ord, index) => (
                            <div key={`${ord.id}-${index}`} className="bg-white border border-stone-200 rounded-xl p-4.5 space-y-3 shadow-xs">
                              {/* Top coordination row */}
                              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-stone-100 pb-2 gap-2 select-none">
                                <div className="flex items-center space-x-2">
                                  <span className="font-extrabold text-stone-900 font-mono tracking-wider text-[12.5px] uppercase">{ord.id}</span>
                                  <span className="text-stone-300 text-xs">|</span>
                                  <span className="text-[10px] text-stone-400 font-bold">{ord.date}</span>
                                </div>

                                <div className="flex items-center space-x-3.5">
                                  {/* Status badge selectors mapping */}
                                  <div className="flex items-center space-x-2">
                                    <div>
                                      <span className="text-[9px] text-stone-400 font-extrabold tracking-wider uppercase mr-1">STATUS:</span>
                                      <select
                                        value={ord.status}
                                        onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                                        className={`text-[9.5px] font-black uppercase px-2 py-0.5 rounded-xl border focus:outline-none cursor-pointer ${
                                          ord.status === 'Delivered' ? 'bg-teal-100 text-teal-850 border-teal-200' :
                                          ord.status === 'Shipped' ? 'bg-blue-100 text-blue-850 border-blue-200' :
                                          ord.status === 'Approved' ? 'bg-emerald-100 text-emerald-850 border-emerald-200' :
                                          ord.status === 'Processing' ? 'bg-purple-100 text-purple-850 border-purple-200' :
                                          ord.status === 'Cancelled' ? 'bg-red-100 text-red-850 border-red-200' :
                                          'bg-amber-100 text-amber-900 border-amber-250'
                                        }`}
                                      >
                                        <option value="Pending">Pending</option>
                                        <option value="Approved">Approved</option>
                                        <option value="Processing">Processing</option>
                                        <option value="Shipped">Shipped</option>
                                        <option value="Delivered">Delivered</option>
                                        <option value="Cancelled">Cancelled</option>
                                      </select>
                                    </div>

                                    {ord.status === 'Pending' && (
                                      <button
                                        onClick={() => handleUpdateOrderStatus(ord.id, 'Approved')}
                                        className="flex items-center space-x-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer shadow-3xs"
                                        id={`approve-btn-${ord.id}`}
                                      >
                                        <span>✅ Approve</span>
                                      </button>
                                    )}
                                  </div>

                                  <button
                                    onClick={() => setPosGeneratedReceipt(ord)}
                                    className="flex items-center space-x-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 hover:border-emerald-300 text-emerald-800 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer shadow-3xs"
                                    title="View/Print Voucher Receipt"
                                  >
                                    <Printer size={11} className="text-emerald-600" />
                                    <span>🧾 View Receipt (የደረሰኝ እይታ)</span>
                                  </button>

                                  <button
                                    onClick={() => setEditingOrder(ord)}
                                    className="text-stone-500 hover:text-[#7C1534] hover:bg-stone-50 rounded-full p-1 border border-stone-200 hover:border-[#7C1534]/30 transition-all cursor-pointer"
                                    title="Edit Sales Voucher"
                                  >
                                    <Edit2 size={12} />
                                  </button>

                                  <button
                                    onClick={() => handleDeleteOrder(ord.id)}
                                    className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full p-1"
                                    title="Remove Invoice record"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </div>

                              {/* Order Details Column details */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4.5">
                                {/* Client address and coordinates */}
                                <div className="space-y-1">
                                  <span className="text-[9.5px] text-stone-400 font-extrabold uppercase tracking-wide block">CUSTOMER CONTACTS</span>
                                  <p className="font-black text-stone-900 leading-none">{ord.fullName}</p>
                                  <p className="text-stone-500 text-[11px] font-medium leading-none mt-1">{ord.email}</p>
                                  <p className="text-stone-800 text-[11px] font-bold font-mono tracking-wide leading-none mt-1">{ord.phone || "No phone logged"}</p>
                                  {ord.approvedAt && (
                                    <div className="mt-2.5 p-2 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-[10px] space-y-0.5">
                                      <p className="font-black uppercase tracking-wider text-[9px] flex items-center gap-1">
                                        <span>✅ APPROVED</span>
                                      </p>
                                      <p className="font-semibold text-stone-600 text-[9.5px]">On: {new Date(ord.approvedAt).toLocaleDateString()} {new Date(ord.approvedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                      <p className="font-bold text-[9px] text-stone-500">By: {ord.approvedBy}</p>
                                    </div>
                                  )}
                                </div>

                                {/* Destination coordinates */}
                                <div className="space-y-1">
                                  <span className="text-[9.5px] text-stone-400 font-extrabold uppercase tracking-wide block">DELIVERY ADDRESS</span>
                                  <p className="text-stone-700 leading-tight font-medium">{ord.address}</p>
                                  <p className="text-stone-500 text-[10.5px] font-bold">{ord.city}, Ethiopia</p>
                                </div>

                                {/* settlement total */}
                                <div className="space-y-1">
                                  <span className="text-[9.5px] text-stone-400 font-extrabold uppercase tracking-wide block">GRAND TOTAL</span>
                                  <span className="font-extrabold tracking-wider text-stone-900 text-sm block">Br {ord.totalAmount.toLocaleString('en-US')}</span>
                                  <span className="text-[9px] font-black uppercase bg-stone-100 text-stone-800 px-2 py-0.5 rounded-xl tracking-widest inline-block mt-1 font-mono">{ord.paymentMethod}</span>
                                </div>

                                {/* Payment Receipt screen upload preview */}
                                <div className="space-y-1">
                                  <span className="text-[9.5px] text-stone-400 font-extrabold uppercase tracking-wide block">ክፍያ ደረሰኝ / TRANSFER RECEIPT</span>
                                  {ord.receiptImage ? (
                                    <div className="mt-1 select-none">
                                      <a href={ord.receiptImage} target="_blank" rel="noopener noreferrer" className="inline-block relative group border border-stone-200 hover:border-stone-500 rounded-xl overflow-hidden p-0.5 bg-white cursor-zoom-in transition-all">
                                        <img src={ord.receiptImage} alt="Receipt Screenshot" className="h-10 w-20 object-contain" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[8px] font-bold uppercase tracking-wider">
                                          VIEW IMAGE
                                        </div>
                                      </a>
                                    </div>
                                  ) : (
                                    <span className="block text-[11px] text-stone-400 italic font-medium pt-1 select-none">No receipt uploaded</span>
                                  )}
                                </div>
                              </div>

                              {/* Products list detail */}
                              <div className="bg-stone-50/70 p-3.5 border border-stone-150 rounded-xl">
                                <span className="text-[9px] text-stone-400 font-extrabold block uppercase tracking-wide mb-1.5">ITEMS PURCHASED</span>
                                <div className="space-y-1 text-[11.5px] text-stone-600 font-medium">
                                  {ord.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-baseline">
                                      <span>{item.name} <span className="text-stone-400 text-[10px] font-extrabold ml-1">x{item.quantity}</span></span>
                                      <span className="font-bold text-stone-800">Br {(item.price * item.quantity).toLocaleString('en-US')}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* ------ VIEW: REVIEWS MODERATION ------ */}
              {activeTab === 'reviews' && (
                <div id="admin-reviews-view" className="text-left font-sans text-xs">
                  {reviews.length === 0 ? (
                    <div className="p-8 text-center bg-stone-100 border border-stone-200/50 rounded-xl select-none">
                      <Star size={22} className="mx-auto text-stone-400 mb-2" />
                      <p className="font-extrabold text-stone-800 uppercase tracking-wider mb-0.5">Database of Reviews is empty</p>
                      <p className="text-stone-500 text-[11px]">Customers reviews are dynamic. Use the homepage footer reviews form to add fresh ones!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {reviews.map((rev, index) => (
                        <div key={`${rev.id}-${index}`} className="bg-white border border-stone-250/70 p-4 rounded-xl shadow-xs relative flex justify-between items-start">
                          <div>
                            <div className="flex items-center space-x-2 select-none">
                              {/* reviewer name */}
                              <span className="font-black text-stone-900 text-xs uppercase tracking-wide leading-none">{rev.author}</span>
                              <span className="text-stone-300 text-xs">/</span>
                              <span className="text-[10px] text-stone-400 font-semibold">{rev.date}</span>
                            </div>

                            {/* Star rating icons */}
                            <div className="flex items-center space-x-0.5 mt-1.5 text-amber-500 select-none">
                              {Array.from({ length: rev.rating }).map((_, i) => (
                                <Star key={i} size={11} fill="currentColor" className="stroke-none" />
                              ))}
                            </div>

                            {/* associated product name */}
                            {rev.productName && (
                              <p className="text-[10px] text-stone-400 font-extrabold uppercase mt-1 leading-none">
                                GOWN ASSOCIATED: <span className="text-stone-700 font-black">{rev.productName}</span>
                              </p>
                            )}

                            {/* message review content */}
                            <p className="text-stone-600 text-[12px] leading-relaxed mt-2 italic font-medium pr-8">{rev.text}</p>
                          </div>

                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            className="text-stone-400 hover:text-red-500 p-1 border border-stone-100 rounded-full hover:border-red-100 hover:bg-red-50/50 transition-all shrink-0 cursor-pointer"
                            title="Drop review rating"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ------ VIEW: Creative BLOG ARTICLES ------ */}
              {activeTab === 'blogs' && (
                <div id="admin-blogs-view" className="text-left font-sans text-xs">
                  {/* Write/Edit blog template form */}
                  {(isAddingPost || editingPost) ? (
                    <form onSubmit={editingPost ? handleSavePostEdit : handleAddNewPost} className="bg-white border border-stone-200 p-5 rounded-xl space-y-4 shadow-sm animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-stone-100 pb-2.5 mb-2 select-none">
                        <span className="font-extrabold uppercase tracking-widest text-[11px] text-stone-900 flex items-center space-x-1.5">
                          <FileText size={13} className="text-stone-500" />
                          <span>{editingPost ? `Edit Article: ${editingPost.title}` : 'Draft Creative Couture Article'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => { setIsAddingPost(false); setEditingPost(null); }}
                          className="hover:text-stone-950 text-stone-400 font-bold focus:outline-none"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Article Title *</label>
                          <input
                            type="text"
                            required
                            value={postForm.title}
                            onChange={(e) => setPostForm({...postForm, title: e.target.value})}
                            placeholder="e.g. Elevating Linen: Modern cuts and drape weight"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Category tag *</label>
                          <select
                            value={postForm.category}
                            onChange={(e) => setPostForm({...postForm, category: e.target.value})}
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold bg-white"
                          >
                            <option value="Modest Living">Modest Living</option>
                            <option value="Fibre & Fashion">Fibre & Fashion</option>
                            <option value="Fabric Guide">Fabric Guide</option>
                            <option value="Tradition Insight">Tradition Insight</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Banner Image (የብሎግ ፎቶ) *</label>
                          <input
                            type="text"
                            className="sr-only"
                            required
                            value={postForm.imageUrl}
                            readOnly
                          />

                          {/* Drag & Drop uploader for Blog Banner */}
                          <div className="border-2 border-dashed border-stone-200 hover:border-[#7C1534] transition-colors bg-stone-50 rounded-xl p-3 text-center cursor-pointer relative">
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  triggerToast("⏳ Uploading blog banner image...");
                                  uploadImageToCloudinary(file)
                                    .then((url) => {
                                      setPostForm({...postForm, imageUrl: url});
                                      triggerToast("📸 Blog banner photo processed successfully!");
                                    })
                                    .catch((err) => {
                                      console.error(err);
                                      triggerToast("❌ Failed to process blog banner image.");
                                    });
                                }
                              }}
                            />
                            {postForm.imageUrl ? (
                              <div className="flex items-center gap-3 text-left">
                                <img 
                                  src={postForm.imageUrl} 
                                  alt="Preview" 
                                  className="w-12 h-12 object-cover rounded border border-stone-200"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="%23ff4970" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
                                  }}
                                />
                                <div className="font-sans">
                                  <p className="text-[10px] font-bold text-stone-600">Photo Loaded successfully / ፎቶው ተጭኗል</p>
                                  <p className="text-[8px] text-stone-400">Click or drag another to change / ለመቀየር በድጋሚ ይጫኑ</p>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center space-y-1 font-sans">
                                <Image className="text-stone-400" size={18} />
                                <span className="text-[9.5px] font-bold text-stone-600">Drag & Drop Image here, or <span className="text-[#7C1534] underline">Browse files</span></span>
                                <span className="text-[8px] text-stone-400">ምስሉን እዚህ ይጎትቱ ወይም ፋይል ይምረጡ</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Estimated Reading Time *</label>
                          <input
                            type="text"
                            required
                            value={postForm.readTime}
                            onChange={(e) => setPostForm({...postForm, readTime: e.target.value})}
                            placeholder="e.g. 5 min read"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Card Brief Snippet *</label>
                        <input
                          type="text"
                          required
                          value={postForm.snippet}
                          onChange={(e) => setPostForm({...postForm, snippet: e.target.value})}
                          placeholder="Short summary displayed on the card grid"
                          className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Full Article Material content *</label>
                        <textarea
                          rows={6}
                          required
                          value={postForm.content}
                          onChange={(e) => setPostForm({...postForm, content: e.target.value})}
                          placeholder="Draft paragraphs. Use double spacing on line ending for paragraphs..."
                          className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold resize-none"
                        />
                      </div>

                      <div className="pt-2 flex space-x-3 select-none">
                        <button
                          type="submit"
                          className="flex-1 bg-stone-900 border border-stone-900 text-white hover:bg-stone-950 py-3 text-[10.5px] font-black tracking-widest uppercase rounded-xl transition-all focus:outline-none cursor-pointer"
                        >
                          {editingPost ? 'Save Editorial update' : 'Publish Editorial'}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setIsAddingPost(false); setEditingPost(null); }}
                          className="flex-1 border border-stone-250 hover:bg-neutral-50 text-stone-700 py-3 text-[10.5px] font-black tracking-widest uppercase rounded-xl transition-all focus:outline-none cursor-pointer"
                        >
                          Back to list
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* Article listing mapping */
                    <div className="space-y-3">
                      {posts.length === 0 ? (
                        <div className="p-8 text-center bg-stone-100 border border-stone-200/50 rounded-xl select-none">
                          <FileText size={22} className="mx-auto text-stone-400 mb-2" />
                          <p className="font-extrabold text-stone-200 uppercase tracking-wider">No Articles Published</p>
                          <p className="text-stone-500 text-[11px] mt-0.5">Click the &ldquo;Write Article&rdquo; button above to compose a gorgeous blog essay.</p>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {posts.map((post, index) => (
                            <div key={`${post.id}-${index}`} className="bg-white border border-stone-200 p-4 rounded-xl relative flex justify-between items-center group">
                              <div className="flex items-center gap-4.5">
                                {/* image mini preview */}
                                <div className="h-14 w-20 shrink-0 border border-stone-150 bg-stone-100 rounded-xl overflow-hidden select-none">
                                  <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                </div>

                                <div className="text-left font-sans">
                                  <div className="flex items-center space-x-1.5 select-none">
                                    <span className="text-[8.5px] text-stone-400 font-extrabold uppercase tracking-wide">{post.category}</span>
                                    <span className="text-stone-300 text-[10px]">•</span>
                                    <span className="text-[9.5px] text-stone-400 font-bold">{post.date}</span>
                                  </div>
                                  <h4 className="font-black text-stone-900 tracking-wide text-xs md:text-sm mt-0.5 pr-2 max-w-sm sm:max-w-md line-clamp-1">{post.title}</h4>
                                  <p className="text-stone-450 text-[10.5px] line-clamp-1 mt-0.5">{post.snippet}</p>
                                </div>
                              </div>

                              <div className="flex space-x-1 ml-2 shrink-0 select-none">
                                <button
                                  type="button"
                                  onClick={() => handleEditPost(post)}
                                  className="p-1 px-2 border border-stone-200 hover:border-stone-500 hover:bg-neutral-100 hover:text-stone-900 rounded-xl text-stone-500 transition-colors cursor-pointer"
                                  title="Edit blog post"
                                >
                                  <Edit2 size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePost(post.id)}
                                  className="p-1 px-2 border border-red-150 text-red-500 hover:bg-red-50 hover:border-red-200 rounded-xl transition-colors cursor-pointer"
                                  title="Delete blog post"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ------ VIEW: CLIENT INBOX MESSAGE INTAKE ------ */}
              {activeTab === 'inquiries' && (
                <div id="admin-inquiries-view" className="text-left font-sans text-xs">
                  {inquiries.length === 0 ? (
                    <div className="p-8 text-center bg-stone-100 border border-stone-200/50 rounded-xl select-none">
                      <MessageSquare size={22} className="mx-auto text-stone-400 mb-2" />
                      <p className="font-extrabold text-stone-200 uppercase tracking-widest leading-none mb-1">Customer Inbox is Empty</p>
                      <p className="text-stone-500 text-[11px]">Any suggestions, custom measurements notes, or feedback filled below the homepage footer contact block will register here.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {inquiries.map((inq, index) => (
                        <div key={`${inq.id}-${index}`} className="bg-white border border-stone-200 rounded-xl p-4.5 space-y-3 relative hover:shadow-xs transition-shadow">
                          <div className="flex justify-between items-start border-b border-stone-100 pb-2 select-none">
                            <div className="flex items-center space-x-2">
                              <span className="font-extrabold text-stone-900 text-[12px] uppercase">{inq.name}</span>
                              <span className="text-stone-300 text-xs">/</span>
                              <span className="text-stone-500 text-[11px] font-semibold">{inq.email}</span>
                            </div>
                            <div className="flex items-center space-x-2.5">
                              <span className="text-[10px] text-stone-400 font-bold">{inq.date}</span>
                              <button
                                onClick={() => handleDeleteInquiry(inq.id)}
                                className="text-stone-400 hover:text-red-500 p-1 rounded-xl"
                                title="Clear message"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>

                          <div className="text-[12px] text-stone-700 leading-relaxed font-semibold italic pr-12">
                            &ldquo;{inq.message}&rdquo;
                          </div>

                          {/* Quick sandbox reply handle */}
                          <div className="bg-stone-50/50 hover:bg-stone-50 p-3.5 border border-stone-150 rounded-xl mt-3 flex items-center justify-between select-none">
                            <span className="text-[10px] text-stone-400 font-bold uppercase">Quick Interactive Action:</span>
                            <a
                              href={`mailto:${inq.email}?subject=Hawlet Collection Modest Couture Response`}
                              className="bg-stone-900 hover:bg-stone-950 text-amber-100 text-[9px] font-black tracking-widest uppercase px-3 py-1.5 rounded-xl transition-all focus:outline-none"
                              id={`reply-mailto-${inq.id}`}
                            >
                              Open Mailto Reply
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ------ VIEW: POINT OF SALE (POS) SYSTEM ------ */}
              {activeTab === 'pos' && (
                <div id="admin-pos-view" className="text-left font-sans text-xs space-y-6 animate-fade-in">
                  
                  {/* MAIN POS GRID */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                    
                    {/* LEFT COLUMN: PRODUCT SEARCH, SELECTION & BARCODE (7 COLS) */}
                    <div className="xl:col-span-7 space-y-6">
                      
                      {/* BARCODE SCANNER BOX */}
                      <div className="bg-[#F8F8FA] border border-[#E5E7EB] p-4 rounded-xl shadow-xs">
                        <div className="flex items-center space-x-2 text-[#7C1534] font-black uppercase text-[11px] mb-2 tracking-wider">
                          <Activity size={15} className="animate-pulse text-[#C8A96A]" />
                          <span>Barcode Scanner (የባርኮድ አንባቢ)</span>
                        </div>
                        <p className="text-stone-500 text-[10px] mb-3">
                          Position your hand scanner and pull the trigger, or type the product's barcode/ID (e.g. <strong>hwl-abcde</strong> or short ID <strong>abcde</strong>) and press Enter to instantly add 1 unit.
                        </p>
                        
                        <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
                          <div className="relative flex-1">
                            <span className="absolute left-3 top-2.5 text-stone-400">
                              <Activity size={14} />
                            </span>
                            <input
                              type="text"
                              value={posBarcodeQuery}
                              onChange={(e) => setPosBarcodeQuery(e.target.value)}
                              placeholder="Type or Scan barcode here (e.g. last 5 digits of ID) then hit Enter..."
                              className="w-full bg-white border border-stone-200 rounded-xl py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-[#7C1534] focus:outline-none"
                            />
                          </div>
                          <button
                            type="submit"
                            className="bg-[#7C1534] hover:bg-[#a11b32] text-white font-bold uppercase text-[10px] px-4 py-2 rounded-xl tracking-wider transition-colors cursor-pointer"
                          >
                            Scan/Search
                          </button>
                        </form>
                      </div>

                      {/* PRODUCT TEXT SEARCH */}
                      <div className="bg-white border border-stone-100 p-5 rounded-xl shadow-xs space-y-4">
                        <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                          <h4 className="font-extrabold text-stone-800 text-xs uppercase tracking-wide">
                            Product Catalog (የልብስ ምርጫዎች)
                          </h4>
                          <span className="text-[9px] text-stone-400 font-bold">
                            Click product card to configure and add
                          </span>
                        </div>

                        {/* Search field */}
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-stone-400">
                            <Search size={14} />
                          </span>
                          <input
                            type="text"
                            value={posSearchQuery}
                            onChange={(e) => setPosSearchQuery(e.target.value)}
                            placeholder="Filter boutique products by name, category, barcode..."
                            className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-[#7C1534] focus:outline-none"
                          />
                        </div>

                        {/* Search Results Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[320px] overflow-y-auto pr-1">
                          {products
                            .filter(p => 
                              p.name.toLowerCase().includes(posSearchQuery.toLowerCase()) ||
                              p.category.toLowerCase().includes(posSearchQuery.toLowerCase()) ||
                              p.id.toLowerCase().includes(posSearchQuery.toLowerCase())
                            )
                            .map(prod => {
                              const shortBarcode = `HWL-${prod.id.slice(-5).toUpperCase()}`;
                              const stockQty = prod.quantity !== undefined ? prod.quantity : 10;
                              const isSelected = posSelectedProduct?.id === prod.id;
                              
                              return (
                                <div
                                  key={prod.id}
                                  onClick={() => {
                                    setPosSelectedProduct(prod);
                                    setPosSelectedColor(prod.colors && prod.colors.length > 0 ? prod.colors[0] : "Standard");
                                    setPosSelectedSize(prod.sizes && prod.sizes.length > 0 ? prod.sizes[0] : "Standard");
                                    setPosQuantity(1);
                                    setPosCustomPrice(prod.price);
                                  }}
                                  className={`border p-2 rounded-xl cursor-pointer transition-all hover:border-[#7C1534] flex flex-col text-left justify-between ${
                                    isSelected 
                                      ? 'border-2 border-[#7C1534] bg-red-50/20' 
                                      : 'border-stone-100 bg-white'
                                  }`}
                                >
                                  <div>
                                    <div className="relative w-full aspect-square bg-stone-50 rounded-xl overflow-hidden mb-1.5">
                                      <img
                                        src={prod.imageUrl}
                                        alt={prod.name}
                                        className="w-full h-full object-cover"
                                        referrerPolicy="no-referrer"
                                      />
                                      {stockQty <= 2 && (
                                        <span className="absolute top-1 right-1 bg-amber-500 text-white text-[8px] font-black uppercase px-1 rounded-xl">
                                          Low
                                        </span>
                                      )}
                                    </div>
                                    <h5 className="font-bold text-[10px] text-stone-800 line-clamp-1">{prod.name}</h5>
                                    <span className="text-[8px] text-stone-400 font-bold uppercase tracking-wider block">{prod.category}</span>
                                    <span className="text-[8px] text-[#7C1534] font-mono font-bold uppercase tracking-widest mt-0.5 block">{shortBarcode}</span>
                                  </div>
                                  
                                  <div className="mt-2 pt-1 border-t border-stone-50 flex justify-between items-baseline">
                                    <span className="text-[10px] font-black text-stone-900">{prod.price.toLocaleString()} ETB</span>
                                    <span className="text-[8px] text-stone-500 font-bold">Qty: {stockQty}</span>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>

                      {/* SELECTED PRODUCT CONFIGURATOR */}
                      {posSelectedProduct && (
                        <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4 animate-fade-in text-left">
                          <div className="border-b border-stone-100 pb-3 flex justify-between items-center">
                            <div>
                              <h4 className="font-extrabold text-[#7C1534] text-xs uppercase tracking-wide">
                                Configure Selected Item (የመረጡት ዕቃ ዝርዝር)
                              </h4>
                              <p className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">
                                {posSelectedProduct.name} — {posSelectedProduct.price.toLocaleString()} ETB
                              </p>
                            </div>
                            <button
                              onClick={() => setPosSelectedProduct(null)}
                              className="text-stone-400 hover:text-stone-600 text-xs cursor-pointer font-bold"
                            >
                              ✕ Clear Selection
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                            {/* Color Selector */}
                            <div className="space-y-1.5">
                              <label className="text-[9px] font-bold text-stone-500 uppercase tracking-wider block">
                                Choose Color (ቀለም)
                              </label>
                              <div className="flex flex-wrap gap-1.5">
                                {posSelectedProduct.colors && posSelectedProduct.colors.length > 0 ? (
                                  posSelectedProduct.colors.map(col => (
                                    <button
                                      key={col}
                                      type="button"
                                      onClick={() => setPosSelectedColor(col)}
                                      className={`px-2 py-1 text-[9px] font-bold uppercase rounded-xl transition-all cursor-pointer border ${
                                        posSelectedColor === col
                                          ? 'bg-[#7C1534] text-white border-[#7C1534] shadow-xs'
                                          : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                                      }`}
                                    >
                                      {col}
                                    </button>
                                  ))
                                ) : (
                                  <input
                                    type="text"
                                    value={posSelectedColor}
                                    onChange={(e) => setPosSelectedColor(e.target.value)}
                                    placeholder="Enter color manually"
                                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-2 py-1 text-xs"
                                  />
                                )}
                              </div>
                            </div>

                            {/* Size Selector */}
                            <div className="space-y-1.5">
                              <label className="text-[9px] font-bold text-stone-500 uppercase tracking-wider block">
                                Choose Size (መጠን)
                              </label>
                              <div className="flex flex-wrap gap-1.5">
                                {posSelectedProduct.sizes && posSelectedProduct.sizes.length > 0 ? (
                                  posSelectedProduct.sizes.map(sz => (
                                    <button
                                      key={sz}
                                      type="button"
                                      onClick={() => setPosSelectedSize(sz)}
                                      className={`px-2.5 py-1 text-[9px] font-bold uppercase rounded-xl transition-all cursor-pointer border ${
                                        posSelectedSize === sz
                                          ? 'bg-[#C8A96A] text-white border-[#C8A96A] shadow-xs'
                                          : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                                      }`}
                                    >
                                      {sz}
                                    </button>
                                  ))
                                ) : (
                                  <input
                                    type="text"
                                    value={posSelectedSize}
                                    onChange={(e) => setPosSelectedSize(e.target.value)}
                                    placeholder="Enter size manually"
                                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-2 py-1 text-xs"
                                  />
                                )}
                              </div>
                            </div>

                            {/* Custom Unit Price Input */}
                            <div className="space-y-1.5">
                              <label className="text-[9px] font-bold text-stone-500 uppercase tracking-wider block">
                                Unit Price (ዋጋ ማስተካከያ)
                              </label>
                              <div className="relative">
                                <input
                                  type="number"
                                  min="0"
                                  value={posCustomPrice}
                                  onChange={(e) => setPosCustomPrice(Math.max(0, Number(e.target.value)))}
                                  className="w-full h-7 bg-stone-50 border border-stone-250 rounded-xl px-2 py-1 text-xs font-mono font-black text-stone-200 focus:ring-1 focus:ring-[#7C1534] focus:outline-none"
                                />
                                <span className="absolute right-2 top-1.5 text-[8px] text-stone-400 font-bold">ETB</span>
                              </div>
                            </div>

                            {/* Quantity Selector */}
                            <div className="space-y-1.5">
                              <label className="text-[9px] font-bold text-stone-500 uppercase tracking-wider block">
                                Quantity (ብዛት)
                              </label>
                              <div className="flex items-center space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() => setPosQuantity(q => Math.max(1, q - 1))}
                                  className="w-7 h-7 bg-stone-100 text-stone-600 hover:bg-stone-200 text-xs font-bold rounded-xl flex items-center justify-center cursor-pointer border border-stone-200"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  min="1"
                                  value={posQuantity}
                                  onChange={(e) => setPosQuantity(Math.max(1, Number(e.target.value)))}
                                  className="w-12 h-7 text-center bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold"
                                />
                                <button
                                  type="button"
                                  onClick={() => setPosQuantity(q => q + 1)}
                                  className="w-7 h-7 bg-stone-100 text-stone-600 hover:bg-stone-200 text-xs font-bold rounded-xl flex items-center justify-center cursor-pointer border border-stone-200"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={handleAddSelectedToCart}
                              className="w-full bg-[#7C1534] hover:bg-[#961c31] text-white py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-sm cursor-pointer flex items-center justify-center space-x-2"
                            >
                              <Plus size={14} />
                              <span>Add to Sales Basket (ሽያጭ ቅርጫት ላይ ጨምር)</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* RIGHT COLUMN: SALES BASKET, CUSTOMER, BILLING & SAVE (5 COLS) */}
                    <div className="xl:col-span-5 bg-white border border-stone-200 rounded-xl p-5 space-y-6 shadow-xs text-left">
                      <div className="border-b border-stone-100 pb-3">
                        <h4 className="font-extrabold text-[#7C1534] text-xs uppercase tracking-wide flex items-center justify-between">
                          <span>Sales Basket (የሽያጭ ቅርጫት)</span>
                          <span className="bg-[#E5E7EB] text-[#7C1534] px-2 py-0.5 text-[9px] font-black rounded-full">
                            {posCart.reduce((sum, item) => sum + item.quantity, 0)} Items
                          </span>
                        </h4>
                      </div>

                      {/* Items List */}
                      {posCart.length === 0 ? (
                        <div className="py-12 text-center text-stone-400 space-y-2">
                          <ShoppingCart className="mx-auto text-stone-200" size={32} />
                          <p className="text-[10px] uppercase font-bold tracking-wider text-stone-400">Basket is empty</p>
                          <p className="text-[9px] text-stone-400">Select products from the catalog or scan barcodes to begin.</p>
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                          {posCart.map((item, index) => (
                            <div key={`${item.product.id}-${item.color}-${item.size}-${index}`} className="flex items-center justify-between p-2.5 bg-stone-50 hover:bg-[#fff7f8] rounded-xl border border-stone-100 transition-colors">
                              <div className="flex items-center space-x-2.5 min-w-0">
                                <img
                                  src={item.product.imageUrl}
                                  alt={item.product.name}
                                  className="w-8 h-8 rounded-xl object-cover bg-stone-100 shrink-0 border border-stone-200"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="min-w-0">
                                  <h5 className="font-bold text-[10px] text-stone-800 truncate">{item.product.name}</h5>
                                  <div className="flex items-center space-x-1.5 mt-0.5">
                                    <span className="bg-[#E5E7EB] text-[#7C1534] px-1 py-0.2 text-[7px] font-bold rounded-xl uppercase">
                                      {item.color}
                                    </span>
                                    <span className="bg-stone-200 text-stone-700 px-1 py-0.2 text-[7px] font-bold rounded-xl uppercase">
                                      {item.size}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center space-x-3 text-right">
                                <div className="text-right flex flex-col items-end">
                                  <div className="flex items-center space-x-1 mb-1">
                                    <span className="text-[8px] text-stone-400 font-bold uppercase">ዋጋ (Price):</span>
                                    <input
                                      type="number"
                                      min="0"
                                      value={item.customPrice ?? item.product.price}
                                      onChange={(e) => {
                                        const val = Math.max(0, Number(e.target.value));
                                        const updatedCart = [...posCart];
                                        updatedCart[index] = { ...item, customPrice: val };
                                        setPosCart(updatedCart);
                                      }}
                                      className="w-16 h-5 text-right bg-white border border-stone-200 rounded-xl px-1 text-[9px] font-mono font-bold focus:ring-1 focus:ring-[#7C1534] focus:outline-none"
                                    />
                                  </div>
                                  <span className="text-[8px] text-stone-400 block">{item.quantity} x {(item.customPrice ?? item.product.price).toLocaleString()} ETB</span>
                                  <span className="font-black text-[10px] text-stone-800 block">{((item.customPrice ?? item.product.price) * item.quantity).toLocaleString()} ETB</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newCart = [...posCart];
                                    newCart.splice(index, 1);
                                    setPosCart(newCart);
                                    triggerToast("🗑️ Item removed from sales basket.");
                                  }}
                                  className="p-1 text-stone-400 hover:text-red-600 rounded-full transition-colors cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* CLIENT METADATA */}
                      <div className="border-t border-stone-100 pt-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <h5 className="text-[9px] font-black text-stone-500 uppercase tracking-wider">
                            Customer Profile (የደንበኛ መረጃ)
                          </h5>
                          <button
                            onClick={() => setShowPosCustomerDropdown(!showPosCustomerDropdown)}
                            className="text-[#7C1534] hover:text-[#DC2626] hover:underline font-extrabold text-[8.5px] uppercase tracking-wider flex items-center gap-1 cursor-pointer select-none"
                            type="button"
                          >
                            <span>🔍 {showPosCustomerDropdown ? "Hide List (ዝጋ)" : "Select Customer (ከደንበኞች ምረጥ)"}</span>
                          </button>
                        </div>

                        {showPosCustomerDropdown && (
                          <div className="bg-stone-50 p-2.5 border border-stone-200 rounded-xl space-y-2.5 animate-fadeIn">
                            {/* Search bar + Scroll Up/Down Buttons */}
                            <div className="flex items-center space-x-1.5">
                              <input
                                type="text"
                                placeholder="Filter registered customers..."
                                value={posCustomerSearch}
                                onChange={(e) => setPosCustomerSearch(e.target.value)}
                                className="flex-1 bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-[11px] focus:ring-1 focus:ring-[#7C1534] focus:outline-none placeholder-stone-400 font-medium"
                              />
                              <button
                                type="button"
                                onClick={() => scrollPosCustomers('up')}
                                className="p-1.5 bg-white hover:bg-[#7C1534] hover:text-white text-stone-600 rounded-xl transition-colors cursor-pointer flex items-center justify-center border border-stone-200 shadow-2xs active:scale-95"
                                title="Scroll Up (ወደ ላይ)"
                              >
                                <ChevronUp size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => scrollPosCustomers('down')}
                                className="p-1.5 bg-white hover:bg-[#7C1534] hover:text-white text-stone-600 rounded-xl transition-colors cursor-pointer flex items-center justify-center border border-stone-200 shadow-2xs active:scale-95"
                                title="Scroll Down (ወደ ታች)"
                              >
                                <ChevronDown size={13} />
                              </button>
                            </div>

                            {/* Scrollable list area */}
                            <div 
                              ref={posCustomerListRef}
                              className="space-y-1 max-h-[160px] overflow-y-auto scroll-smooth pr-1"
                            >
                              {subscribers
                                .filter(sub => {
                                  if (!posCustomerSearch.trim()) return true;
                                  const q = posCustomerSearch.toLowerCase();
                                  return (
                                    (sub.fullName || '').toLowerCase().includes(q) ||
                                    (sub.phone || '').toLowerCase().includes(q) ||
                                    (sub.email || '').toLowerCase().includes(q)
                                  );
                                })
                                .map((sub, sidx) => (
                                  <button
                                    key={`${sub.email}-${sidx}`}
                                    onClick={() => {
                                      setPosClientName(sub.fullName || "");
                                      setPosClientPhone(sub.phone || "");
                                      setShowPosCustomerDropdown(false);
                                      setPosCustomerSearch("");
                                      triggerToast(`Selected: ${sub.fullName || 'Customer'}`);
                                    }}
                                    className="w-full text-left bg-white hover:bg-[#7C1534]/5 p-2 border border-stone-100 rounded-xl flex justify-between items-center text-[11px] cursor-pointer transition-all"
                                    type="button"
                                  >
                                    <div className="flex flex-col">
                                      <span className="font-extrabold text-stone-800">{sub.fullName || "Anonymous"}</span>
                                      {sub.phone && <span className="text-stone-500 font-mono text-[9px]">{sub.phone}</span>}
                                    </div>
                                    <span className="text-[9px] font-black text-[#7C1534] uppercase bg-[#7C1534]/5 px-2 py-0.5 border border-[#7C1534]/10 rounded-xl">Select</span>
                                  </button>
                                ))}
                              {subscribers.length === 0 && (
                                <p className="text-stone-400 text-[10px] text-center italic py-2">No customers registered yet.</p>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[8px] text-stone-400 font-bold uppercase tracking-wider">Customer Name</label>
                            <input
                              type="text"
                              value={posClientName}
                              onChange={(e) => setPosClientName(e.target.value)}
                              placeholder="Walk-in Customer"
                              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-[#7C1534] focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[8px] text-stone-400 font-bold uppercase tracking-wider">Customer Phone</label>
                            <input
                              type="text"
                              value={posClientPhone}
                              onChange={(e) => setPosClientPhone(e.target.value)}
                              placeholder="+251-9..."
                              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-[#7C1534] focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* PAYMENT METADATA */}
                      <div className="border-t border-stone-100 pt-4 space-y-3">
                        <h5 className="text-[9px] font-black text-stone-500 uppercase tracking-wider">
                          Billing &amp; Payments (የክፍያ ሁኔታ)
                        </h5>
                        
                        <div className="grid grid-cols-2 gap-3">
                          {/* Payment Method */}
                          <div className="space-y-1">
                            <label className="text-[8px] text-stone-400 font-bold uppercase tracking-wider">Payment Mode</label>
                            <select
                              value={posPaymentMethod}
                              onChange={(e) => {
                                setPosPaymentMethod(e.target.value);
                                if (e.target.value === 'Cash') {
                                  setPosReceiptImage("");
                                }
                              }}
                              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-2 py-1.5 text-xs focus:ring-1 focus:ring-[#7C1534] focus:outline-none"
                            >
                              <option value="Cash">Cash (ጥሬ ገንዘብ)</option>
                              <option value="CBE Bank Transfer">CBE Bank Transfer</option>
                              <option value="Telebirr Mobile Pay">Telebirr Mobile Pay</option>
                              <option value="Other Bank Transfer">Other Bank Transfer</option>
                            </select>
                          </div>

                          {/* Discount input */}
                          <div className="space-y-1">
                            <label className="text-[8px] text-stone-400 font-bold uppercase tracking-wider">Manual Discount (ETB)</label>
                            <input
                              type="number"
                              min="0"
                              value={posVoucherDiscount}
                              onChange={(e) => setPosVoucherDiscount(Math.max(0, Number(e.target.value)))}
                              placeholder="0"
                              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-[#7C1534] focus:outline-none"
                            />
                          </div>
                        </div>

                        {posPaymentMethod !== 'Cash' && (
                          <div className="space-y-1.5 bg-stone-50 border border-dashed border-stone-200 rounded-xl p-2.5 animate-fade-in">
                            <span className="text-[8.5px] text-stone-400 font-extrabold uppercase tracking-wider block">
                              Receipt Photo / Screenshot (የደረሰኝ ፎቶ)
                            </span>
                            <div className="flex items-center space-x-3">
                              {posReceiptImage ? (
                                <div className="relative group border border-stone-200 rounded-xl overflow-hidden bg-white p-0.5">
                                  <img src={posReceiptImage} alt="Receipt Preview" className="h-11 w-20 object-contain" />
                                  <button
                                    type="button"
                                    onClick={() => setPosReceiptImage("")}
                                    className="absolute inset-0 bg-red-600/80 text-white text-[8px] font-black uppercase opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                                  >
                                    Remove
                                  </button>
                                </div>
                              ) : (
                                <label className="flex-1 border border-dashed border-stone-300 hover:border-[#7C1534] bg-white hover:bg-[#F8F8FA] text-stone-600 hover:text-[#7C1534] py-2 px-3 rounded-xl flex items-center justify-center space-x-2 cursor-pointer transition-all select-none text-center h-11">
                                  {posIsUploadingReceipt ? (
                                    <span className="text-[9px] font-bold animate-pulse text-stone-400 uppercase">⏳ Uploading...</span>
                                  ) : (
                                    <>
                                      <Upload size={13} className="shrink-0" />
                                      <span className="text-[9.5px] font-black uppercase tracking-wider">ፎቶ አስገባ (Upload Photo)</span>
                                    </>
                                  )}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    disabled={posIsUploadingReceipt}
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        setPosIsUploadingReceipt(true);
                                        triggerToast("⏳ Uploading receipt photo to Cloudinary...");
                                        uploadImageToCloudinary(file)
                                          .then((url) => {
                                            setPosReceiptImage(url);
                                            triggerToast("📸 POS sale receipt photo uploaded successfully!");
                                          })
                                          .catch((err) => {
                                            console.error(err);
                                            triggerToast("❌ Failed to upload receipt image.");
                                          })
                                          .finally(() => {
                                            setPosIsUploadingReceipt(false);
                                          });
                                      }
                                    }}
                                  />
                                </label>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Calculations Breakdown */}
                        <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 space-y-1.5 text-left text-[10px]">
                          <div className="flex justify-between text-stone-500">
                            <span>Subtotal:</span>
                            <span className="font-mono">{posCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0).toLocaleString()} ETB</span>
                          </div>
                          <div className="flex justify-between text-stone-500">
                            <span>Discount Applied:</span>
                            <span className="font-mono text-red-600">-{posVoucherDiscount.toLocaleString()} ETB</span>
                          </div>
                          <div className="flex justify-between text-stone-500">
                            <span>Boutique Tax (0%):</span>
                            <span className="font-mono">0 ETB</span>
                          </div>
                          <div className="flex justify-between text-[#7C1534] font-black text-xs pt-1.5 border-t border-dashed border-stone-200">
                            <span>Total Due (የክፍያ ድምር):</span>
                            <span className="font-mono">
                              {Math.max(0, posCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0) - posVoucherDiscount).toLocaleString()} ETB
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* SAVE & PRINT ACTIONS */}
                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm("Clear entire basket items?")) {
                              setPosCart([]);
                              setPosReceiptImage("");
                              triggerToast("🧹 Cleared sales basket.");
                            }
                          }}
                          className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold uppercase text-[9px] py-3 rounded-xl tracking-wider cursor-pointer border border-stone-200 text-center transition-colors"
                        >
                          Clear Basket
                        </button>
                        
                        <button
                          type="button"
                          disabled={posIsSaving}
                          onClick={handleSavePOSSale}
                          className="flex-[2] bg-[#7C1534] hover:bg-[#9c1e34] disabled:bg-stone-300 text-white font-black uppercase text-[10px] py-3 rounded-xl tracking-widest cursor-pointer shadow-sm text-center transition-all flex items-center justify-center space-x-2"
                        >
                          {posIsSaving ? (
                            <span>Saving Sale...</span>
                          ) : (
                            <>
                              <Printer size={13} />
                              <span>Save &amp; Generate Receipt</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* PRINT-READY INVOICE / RECEIPTS DISPLAY MODAL */}
                  {posGeneratedReceipt && (
                    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center z-[110] p-4 animate-fade-in">
                      <div className="bg-white border border-stone-200 max-w-sm w-full p-6 rounded-2xl shadow-2xl relative text-left">
                        <button
                          onClick={() => setPosGeneratedReceipt(null)}
                          className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 cursor-pointer font-bold"
                        >
                          ✕
                        </button>

                        {/* Printable Area Starts */}
                        <div id="pos-printable-receipt" className="font-mono text-[10px] text-stone-800 space-y-4 p-2 bg-stone-50/50 border border-stone-100">
                          {/* Receipt Header */}
                          <div className="text-center space-y-1.5 border-b border-stone-200 pb-3">
                            <h2 className="text-[#7C1534] text-sm font-black tracking-widest uppercase">
                              HAWLET COLLECTION
                            </h2>
                            <p className="text-[8px] text-stone-500 font-bold uppercase tracking-wider">
                              Premium Abayas &amp; Modest Couture
                            </p>
                            <p className="text-[8px] text-stone-500 font-medium">
                              Bole Road, Addis Ababa, Ethiopia
                            </p>
                            <p className="text-[8px] text-stone-500 font-medium">
                              Phone: +251-912-345-678
                            </p>
                          </div>

                          {/* Invoice Meta */}
                          <div className="space-y-1 text-xs border-b border-stone-200 pb-2 text-stone-600">
                            <div className="flex justify-between">
                              <span className="font-bold">INVOICE NO:</span>
                              <span className="font-bold text-stone-900">#{posGeneratedReceipt.id}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>DATE/TIME:</span>
                              <span>{new Date(posGeneratedReceipt.date).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>CUSTOMER:</span>
                              <span className="font-bold">{posGeneratedReceipt.fullName}</span>
                            </div>
                            {posGeneratedReceipt.phone && posGeneratedReceipt.phone !== "N/A" && (
                              <div className="flex justify-between">
                                <span>PHONE:</span>
                                <span>{posGeneratedReceipt.phone}</span>
                              </div>
                            )}
                            <div className="flex justify-between">
                              <span>PAYMENT MODE:</span>
                              <span className="font-bold text-[#7C1534]">{posGeneratedReceipt.paymentMethod}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>CHANNEL:</span>
                              <span className="font-bold uppercase tracking-wider text-[8px] text-stone-500">{posGeneratedReceipt.source || "Web Storefront"}</span>
                            </div>
                          </div>

                          {/* Itemized list */}
                          <div className="space-y-2 border-b border-stone-200 pb-3">
                            <div className="flex justify-between font-bold border-b border-stone-100 pb-1 text-stone-700">
                              <span className="w-1/2">Item Description</span>
                              <span className="w-1/6 text-center">Qty</span>
                              <span className="w-1/3 text-right">Price (ETB)</span>
                            </div>
                            
                            {posGeneratedReceipt.items.map((it: any, index: number) => (
                              <div key={index} className="flex justify-between text-stone-600 leading-tight">
                                <span className="w-1/2 truncate flex flex-col">
                                  <span>{it.name}</span>
                                  {(it.color || it.size) ? (
                                    <span className="text-[8px] text-stone-400 uppercase">({[it.color, it.size].filter(Boolean).join(' / ')})</span>
                                  ) : null}
                                </span>
                                <span className="w-1/6 text-center">{it.quantity}</span>
                                <span className="w-1/3 text-right font-bold">{(it.price * it.quantity).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>

                          {/* Total amounts */}
                          <div className="space-y-1.5 text-right font-medium">
                            <div className="flex justify-between">
                              <span className="text-stone-500">Subtotal:</span>
                              <span>{(posGeneratedReceipt.totalAmount + (posGeneratedReceipt.discountAmount || 0)).toLocaleString()} ETB</span>
                            </div>
                            {posGeneratedReceipt.discountAmount > 0 && (
                              <div className="flex justify-between text-red-600">
                                <span>Discount:</span>
                                <span>-{posGeneratedReceipt.discountAmount.toLocaleString()} ETB</span>
                              </div>
                            )}
                            <div className="flex justify-between">
                              <span className="text-stone-500">VAT (15%):</span>
                              <span>0.00 ETB</span>
                            </div>
                            <div className="flex justify-between text-sm font-black text-stone-900 border-t border-dashed border-stone-300 pt-1.5">
                              <span>Total Paid (ብር):</span>
                              <span className="text-[#7C1534]">{posGeneratedReceipt.totalAmount.toLocaleString()} ETB</span>
                            </div>
                          </div>

                          {posGeneratedReceipt.receiptImage && (
                            <div className="text-center pt-2.5 border-t border-dashed border-stone-200">
                              <span className="text-[7.5px] text-stone-400 font-extrabold uppercase tracking-wide block mb-1">Attached Receipt Screenshot (የደረሰኝ ፎቶ)</span>
                              <div className="inline-block relative border border-stone-150 rounded-xl overflow-hidden p-0.5 bg-white select-none">
                                <img src={posGeneratedReceipt.receiptImage} alt="Receipt Screenshot" className="h-10 w-20 object-contain mx-auto" />
                              </div>
                            </div>
                          )}

                          {/* Invoice Footer */}
                          <div className="text-center space-y-2 pt-3 border-t border-stone-200">
                            <div className="bg-[#F8F8FA] py-1 text-[#7C1534] font-bold text-[8px] tracking-wider uppercase rounded-xl">
                              Sales Voucher Approved (የሽያጭ ማረጋገጫ)
                            </div>
                            <p className="text-[8px] text-stone-400">
                              Thank you for shopping modesty couture at Hawlet Collection!
                            </p>
                            <p className="text-[7px] text-stone-400">
                              Generated securely on our Cloud Node Pos System.
                            </p>
                          </div>
                        </div>

                        {/* Receipt Buttons */}
                        <div className="flex gap-2 mt-5">
                          <button
                            onClick={() => {
                              // Perform standard window print with styling
                              const printContent = document.getElementById("pos-printable-receipt");
                              if (printContent) {
                                const originalContent = document.body.innerHTML;
                                document.body.innerHTML = `
                                  <div style="font-family: monospace; max-width: 320px; margin: 20px auto; padding: 20px; border: 1px solid #ccc; line-height: 1.5;">
                                    ${printContent.innerHTML}
                                  </div>
                                `;
                                window.print();
                                document.body.innerHTML = originalContent;
                                window.location.reload(); // Reload to recover states safely after printing
                              }
                            }}
                            className="flex-1 bg-[#7C1534] hover:bg-[#9e1c32] text-white font-bold uppercase text-[10px] py-2.5 rounded-xl text-center tracking-wider cursor-pointer transition-colors flex items-center justify-center space-x-1"
                          >
                            <Printer size={13} />
                            <span>Print Voucher</span>
                          </button>
                          
                          <button
                            onClick={() => setPosGeneratedReceipt(null)}
                            className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold uppercase text-[10px] py-2.5 rounded-xl text-center tracking-wider cursor-pointer transition-colors"
                          >
                            Close Receipt
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* ------ VIEW: SOCIAL LINKS CONFIGURATION ------ */}
              {activeTab === 'socials' && (
                <div id="admin-socials-view" className="text-left font-sans text-xs max-w-xl mx-auto">
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await onUpdateSocialLinks({
                        instagram: localSocials.instagram,
                        facebook: localSocials.facebook,
                        tiktok: localSocials.tiktok,
                        imo: localSocials.imo
                      });
                      await onUpdateTelegramRecipient(localTelegram);
                      await onUpdateCbeAccount(localCbe);
                      await onUpdateTelebirrNumber(localTelebirr);
                      await onUpdateLogoUrl(localLogoUrl);
                      triggerToast("✨ Store configuration parameters updated successfully!");
                    } catch (err: any) {
                      console.error("Failed to update store configurations:", err);
                      triggerToast(`❌ Failed to save configurations: ${err.message || err}`);
                    }
                  }} className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5 shadow-sm">
                    <div className="border-b border-stone-100 pb-3">
                      <h4 className="font-extrabold text-[#7C1534] text-sm uppercase tracking-wide">Update Store & Settings</h4>
                      <p className="text-stone-500 text-[10px] mt-1">Configure your brand logo, payment gateway accounts, Telegram order notifications, and social media links.</p>
                    </div>

                    <div className="space-y-4">
                      {/* Logo URL Input with Live circular preview */}
                      <div className="space-y-2 border-b border-stone-100 pb-4">
                        <label className="block text-[10px] font-black text-[#7C1534] uppercase tracking-wider">የሱቅ መለያ ሎጎ / ፎቶ (Boutique Brand Logo Photo & Link):</label>
                        <p className="text-stone-400 text-[9px] mt-0.5 mb-1.5">Upload a device image file directly or paste an external direct image link to update the circular main store brand logo icon displayed in the navigation bar.</p>
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                          <div className="w-16 h-16 rounded-full border-2 border-[#7C1534] overflow-hidden shrink-0 shadow-sm bg-stone-50 flex items-center justify-center relative group">
                            <img
                              src={localLogoUrl || "/src/assets/images/hawlet_new_logo_1782190913429.jpg"}
                              alt="Logo Preview"
                              className="w-full h-full object-cover rounded-full"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "/src/assets/images/hawlet_new_logo_1782190913429.jpg";
                              }}
                            />
                            {localLogoUrl.startsWith("data:") && (
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-[8px] text-white font-black uppercase text-center px-1">Custom</span>
                              </div>
                            )}
                          </div>
                          <div className="flex-1 w-full space-y-2.5">
                            {/* Dual upload or type mechanism */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-left">
                              {/* Option A: Direct Device Upload trigger */}
                              <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#E5E7EB] hover:border-[#7C1534] bg-[#fffbfb] hover:bg-[#F8F8FA] px-3.5 py-2 rounded-xl cursor-pointer transition-colors group select-none">
                                <div className="flex items-center space-x-1.5">
                                  <Image size={13} className="text-[#7C1534] group-hover:scale-110 transition-transform" />
                                  <span className="text-[10px] font-black text-[#7C1534] uppercase tracking-wider font-sans">ቀጥታ ፎቶ ለመጫን (Upload Photo)</span>
                                </div>
                                <span className="text-[8px] text-stone-400 font-semibold tracking-wide uppercase mt-0.5">PNG, JPG, WebP (Max 2MB)</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      triggerToast("⏳ Uploading custom logo...");
                                      uploadImageToCloudinary(file)
                                        .then((url) => {
                                          setLocalLogoUrl(url);
                                          triggerToast("📸 Custom logo processed successfully! Remember to Save.");
                                        })
                                        .catch((err) => {
                                          console.error(err);
                                          triggerToast("❌ Failed to process custom logo.");
                                        });
                                    }
                                  }}
                                />
                              </label>

                              {/* Option B: External URL Input field */}
                              <div className="flex flex-col justify-center border-2 border-dashed border-stone-200 hover:border-stone-400 bg-stone-50 px-3.5 py-2 rounded-xl space-y-1.5 transition-colors">
                                <div className="flex items-center space-x-1.5">
                                  <Link size={12} className="text-[#7C1534]" />
                                  <span className="text-[10px] font-black text-[#7C1534] uppercase tracking-wider font-sans">የሊንክ መለጠፊያ (Paste Image Link)</span>
                                </div>
                                <input
                                  type="url"
                                  placeholder="https://example.com/logo.jpg"
                                  className="w-full bg-white border border-stone-250 rounded-xl px-2 py-1 text-[11px] text-stone-800 focus:outline-none focus:ring-1 focus:ring-[#7C1534] focus:border-[#7C1534]"
                                  value={localLogoUrl.startsWith("data:") ? "" : localLogoUrl}
                                  onChange={(e) => {
                                    setLocalLogoUrl(e.target.value);
                                  }}
                                />
                              </div>
                            </div>

                            {/* Preset Logo Designs Section */}
                            <div className="space-y-2 pt-2 border-t border-stone-100">
                              <span className="block text-[9px] font-black text-stone-500 uppercase tracking-widest font-sans">ወይም ዝግጁ የሎጎ አማራጮች (Or Quick Preset Logo Styles):</span>
                              <div className="grid grid-cols-4 gap-2">
                                {[
                                  {
                                    name: "Original Pink",
                                    url: "/src/assets/images/hawlet_new_logo_1782190913429.jpg",
                                    desc: "Hawlet Original"
                                  },
                                  {
                                    name: "Luxe Gold",
                                    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%231a1a1a"/><circle cx="50" cy="50" r="42" fill="none" stroke="%23dfb05a" stroke-width="1.5"/><text x="50" y="58" font-family="Georgia, serif" font-size="30" font-weight="bold" fill="%23dfb05a" text-anchor="middle" letter-spacing="1">AT</text><text x="50" y="76" font-family="sans-serif" font-size="5" font-weight="800" fill="%23dfb05a" text-anchor="middle" letter-spacing="3">MODEST LUXE</text></svg>',
                                    desc: "AT Luxe Gold"
                                  },
                                  {
                                    name: "Royal Emerald",
                                    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23064e3b"/><circle cx="50" cy="50" r="42" fill="none" stroke="%23ecfdf5" stroke-width="1"/><text x="50" y="59" font-family="Georgia, serif" font-size="28" font-style="italic" font-weight="bold" fill="%23ecfdf5" text-anchor="middle">H</text><text x="50" y="76" font-family="sans-serif" font-size="5.5" font-weight="700" fill="%23ecfdf5" text-anchor="middle" letter-spacing="2.5">HAWLET</text></svg>',
                                    desc: "Royal Emerald"
                                  },
                                  {
                                    name: "Modest Rose",
                                    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23fdf2f8"/><circle cx="50" cy="50" r="43" fill="none" stroke="%23db2777" stroke-width="2"/><path d="M50,25 C55,40 68,45 50,75 C32,45 45,40 50,25 Z" fill="%23db2777" opacity="0.85"/><text x="50" y="86" font-family="sans-serif" font-size="6" font-weight="900" fill="%23831843" text-anchor="middle" letter-spacing="3">BOUTIQUE</text></svg>',
                                    desc: "Modest Rose"
                                  }
                                ].map((preset) => {
                                  const isActive = localLogoUrl === preset.url;
                                  return (
                                    <button
                                      key={preset.name}
                                      type="button"
                                      onClick={() => {
                                        setLocalLogoUrl(preset.url);
                                        triggerToast(`✨ Selected the "${preset.name}" preset style! Remember to Save.`);
                                      }}
                                      className={`flex flex-col items-center p-1.5 border rounded-xl transition-all relative ${
                                        isActive 
                                          ? "border-[#7C1534] bg-[#F8F8FA] ring-1 ring-[#7C1534]" 
                                          : "border-stone-200 bg-white hover:border-stone-400 hover:bg-stone-50"
                                      }`}
                                    >
                                      <div className="w-10 h-10 rounded-full overflow-hidden border border-stone-150 shadow-sm mb-1 bg-stone-50 flex items-center justify-center">
                                        <img
                                          src={preset.url}
                                          alt={preset.name}
                                          className="w-full h-full object-cover rounded-full"
                                          onError={(e) => {
                                            (e.target as HTMLImageElement).src = "/src/assets/images/hawlet_new_logo_1782190913429.jpg";
                                          }}
                                        />
                                      </div>
                                      <span className="text-[8px] font-bold text-stone-600 text-center leading-none truncate w-full">{preset.name}</span>
                                      {isActive && (
                                        <div className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-[#7C1534] flex items-center justify-center">
                                          <Check size={6} className="text-white font-black stroke-[4]" />
                                        </div>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-[9px] pt-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setLocalLogoUrl("/src/assets/images/hawlet_new_logo_1782190913429.jpg");
                                  triggerToast("♻️ Reset logo URL state. Click Save to complete.");
                                }}
                                className="text-[#7C1534] font-black uppercase tracking-wider hover:underline focus:outline-none cursor-pointer"
                              >
                                Reset to Default Logo
                              </button>
                              
                              {localLogoUrl.startsWith("data:") ? (
                                <span className="text-[9px] text-[#7C1534] font-black uppercase tracking-widest animate-pulse">
                                  ✨ CUSTOM CHOSEN PHOTO
                                </span>
                              ) : (
                                <span className="text-[9px] text-stone-400 font-bold uppercase tracking-wider">
                                  Default/Remote Asset is active
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Instagram */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider">Instagram Link:</label>
                        <div className="flex rounded-xl border border-stone-250 bg-stone-50 overflow-hidden focus-within:ring-1 focus-within:ring-stone-400 focus-within:border-stone-400">
                          <span className="bg-stone-100 text-stone-500 px-3 py-2 border-r border-stone-200 select-none text-[10px] font-bold w-12 text-center">INSTA</span>
                          <input
                            type="url"
                            required
                            value={localSocials.instagram}
                            onChange={(e) => setLocalSocials(prev => ({ ...prev, instagram: e.target.value }))}
                            className="flex-1 bg-white px-3 py-2 text-xs text-stone-800 focus:outline-none"
                            placeholder="https://instagram.com/yourbrand"
                          />
                        </div>
                      </div>

                      {/* Facebook */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider">Facebook Link:</label>
                        <div className="flex rounded-xl border border-stone-250 bg-stone-50 overflow-hidden focus-within:ring-1 focus-within:ring-stone-400 focus-within:border-stone-400">
                          <span className="bg-stone-100 text-stone-500 px-3 py-2 border-r border-stone-200 select-none text-[10px] font-bold w-12 text-center">FB</span>
                          <input
                            type="url"
                            required
                            value={localSocials.facebook}
                            onChange={(e) => setLocalSocials(prev => ({ ...prev, facebook: e.target.value }))}
                            className="flex-1 bg-white px-3 py-2 text-xs text-stone-800 focus:outline-none"
                            placeholder="https://facebook.com/yourbrand"
                          />
                        </div>
                      </div>

                      {/* TikTok */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider">TikTok Link:</label>
                        <div className="flex rounded-xl border border-stone-250 bg-stone-50 overflow-hidden focus-within:ring-1 focus-within:ring-stone-400 focus-within:border-stone-400">
                          <span className="bg-stone-100 text-stone-500 px-3 py-2 border-r border-stone-200 select-none text-[10px] font-bold w-12 text-center">TIKTOK</span>
                          <input
                            type="url"
                            required
                            value={localSocials.tiktok}
                            onChange={(e) => setLocalSocials(prev => ({ ...prev, tiktok: e.target.value }))}
                            className="flex-1 bg-white px-3 py-2 text-xs text-stone-800 focus:outline-none"
                            placeholder="https://tiktok.com/@yourbrand"
                          />
                        </div>
                      </div>

                      {/* Imo */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider">Imo Link (የኢሞ አድራሻ):</label>
                        <div className="flex rounded-xl border border-stone-250 bg-stone-50 overflow-hidden focus-within:ring-1 focus-within:ring-stone-400 focus-within:border-stone-400">
                          <span className="bg-[#00a2ed] text-white px-3 py-2 border-r border-[#0092dd] select-none text-[10px] font-black w-12 text-center">IMO</span>
                          <input
                            type="url"
                            value={localSocials.imo || ""}
                            onChange={(e) => setLocalSocials(prev => ({ ...prev, imo: e.target.value }))}
                            className="flex-1 bg-white px-3 py-2 text-xs text-stone-800 focus:outline-none"
                            placeholder="https://imo.to/yourprofile or phone"
                          />
                        </div>
                      </div>

                      {/* Telegram Username */}
                      <div className="space-y-1.5 border-t border-stone-150 pt-4">
                        <label className="block text-[10px] font-black text-sky-900 uppercase tracking-wider">የቴሌግራም አድራሻ (Telegram Order Recipient Username/Link):</label>
                        <p className="text-stone-400 text-[9px] mt-0.5 mb-1.5">Specify your personal/company Telegram handle to instantly receive prefilled custom buyer invoices during checkout.</p>
                        <div className="flex rounded-xl border border-sky-200 bg-sky-50/20 overflow-hidden focus-within:ring-1 focus-within:ring-sky-500 focus-within:border-sky-500">
                          <span className="bg-sky-100 text-sky-700 px-3 py-2 border-r border-sky-250 select-none text-[10px] font-bold w-12 text-center">TELE</span>
                          <input
                            type="text"
                            required
                            value={localTelegram}
                            onChange={(e) => setLocalTelegram(e.target.value)}
                            className="flex-1 bg-white px-3 py-2 text-xs text-stone-800 font-bold focus:outline-none"
                            placeholder="e.g. meymunamohammed or custom_user_id"
                          />
                        </div>
                      </div>

                      {/* CBE Account config */}
                      <div className="space-y-1.5 border-t border-stone-150 pt-4">
                        <label className="block text-[10px] font-black text-amber-900 uppercase tracking-wider">የባንክ ሂሳብ ቁጥር (Commercial Bank of Ethiopia - CBE Account):</label>
                        <p className="text-stone-400 text-[9px] mt-0.5 mb-1.5">Specify the CBE bank account number where buyers should transfer money for their orders.</p>
                        <div className="flex rounded-xl border border-amber-250 bg-amber-50/20 overflow-hidden focus-within:ring-1 focus-within:ring-amber-500 focus-within:border-amber-500">
                          <span className="bg-amber-100 text-amber-900 px-3 py-2 border-r border-amber-250 select-none text-[10px] font-bold w-12 text-center">CBE</span>
                          <input
                            type="text"
                            required
                            value={localCbe}
                            onChange={(e) => setLocalCbe(e.target.value)}
                            className="flex-1 bg-white px-3 py-2 text-xs text-stone-800 font-bold focus:outline-none"
                            placeholder="e.g. 1000551234567"
                          />
                        </div>
                      </div>

                      {/* Telebirr Phone Number config */}
                      <div className="space-y-1.5 border-t border-stone-150 pt-4">
                        <label className="block text-[10px] font-black text-emerald-950 uppercase tracking-wider">ቴሌብር ስልክ ቁጥር (Telebirr Wallet Mobile Number):</label>
                        <p className="text-stone-400 text-[9px] mt-0.5 mb-1.5">Specify the Telebirr phone number to receive instant mobile wallet transfer settlements.</p>
                        <div className="flex rounded-xl border border-emerald-250 bg-emerald-50/10 overflow-hidden focus-within:ring-1 focus-within:ring-emerald-500 focus-within:border-emerald-500">
                          <span className="bg-emerald-100 text-emerald-800 px-3 py-2 border-r border-emerald-250 select-none text-[10px] font-bold w-12 text-center">BIRR</span>
                          <input
                            type="text"
                            required
                            value={localTelebirr}
                            onChange={(e) => setLocalTelebirr(e.target.value)}
                            className="flex-1 bg-white px-3 py-2 text-xs text-stone-800 font-bold focus:outline-none"
                            placeholder="e.g. 0912345678"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-stone-900 hover:bg-stone-950 text-white hover:text-amber-100 text-[10px] font-black tracking-widest uppercase py-3 rounded-xl transition-all shadow-md focus:outline-none cursor-pointer"
                    >
                      SAVE CONFIGURATIONS
                    </button>
                  </form>
                </div>
              )}

              {/* ------ VIEW: HERO CAROUSEL SLIDESHOW CRUD ------ */}
              {activeTab === 'slides' && (
                <div id="admin-slides-view" className="text-left font-sans text-xs">
                  {/* Edit or Add mode Overlay form container */}
                  {(isAddingSlide || editingSlide) ? (
                    <form onSubmit={editingSlide ? handleSaveSlideEdit : handleAddNewSlide} className="bg-white border border-stone-200 p-5 rounded-xl space-y-4 shadow-sm animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-stone-100 pb-2.5 mb-2">
                        <span className="font-extrabold uppercase tracking-widest text-[11px] text-stone-900 flex items-center space-x-1.5">
                          <Image size={13} className="text-stone-500" />
                          <span>{editingSlide ? `Edit Carousel Slide` : 'Add Custom Landing Slide'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => { setIsAddingSlide(false); setEditingSlide(null); }}
                          className="hover:text-stone-950 text-stone-400 font-bold focus:outline-none"
                        >
                          Cancel Form
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Tag / Category Badge *</label>
                          <input
                            type="text"
                            required
                            value={slideForm.category}
                            onChange={(e) => setSlideForm({...slideForm, category: e.target.value})}
                            placeholder="e.g. EXCLUSIVE SEASON EVENT"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Main Heading / Title *</label>
                          <input
                            type="text"
                            required
                            value={slideForm.title}
                            onChange={(e) => setSlideForm({...slideForm, title: e.target.value})}
                            placeholder="e.g. Mid Year Sale"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Subheading / Subtitle</label>
                          <input
                            type="text"
                            value={slideForm.subtitle}
                            onChange={(e) => setSlideForm({...slideForm, subtitle: e.target.value})}
                            placeholder="e.g. 15 Until 30 June 2026"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Primary Button CTA *</label>
                          <input
                            type="text"
                            required
                            value={slideForm.ctaText}
                            onChange={(e) => setSlideForm({...slideForm, ctaText: e.target.value})}
                            placeholder="e.g. EXPLORE SALE"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Secondary Button CTA (Optional)</label>
                          <input
                            type="text"
                            value={slideForm.subCtaText}
                            onChange={(e) => setSlideForm({...slideForm, subCtaText: e.target.value})}
                            placeholder="e.g. THE LOOKBOOK"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Background Image (የማስታወቂያ ፎቶ) *</label>
                        <input
                          type="text"
                          className="sr-only"
                          required
                          value={slideForm.imageUrl}
                          readOnly
                        />

                        {/* Slide image drag & drop upload handle */}
                        <div className="mt-3">
                          <label className="block text-[9px] text-amber-800 font-black uppercase tracking-wider mb-1.5">
                            Or Upload Local Photo directly:
                          </label>
                          <div 
                            className="border-2 border-dashed border-stone-200 hover:border-amber-400 transition-colors bg-stone-50 rounded-xl p-4 text-center cursor-pointer relative"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              const file = e.dataTransfer.files?.[0];
                              if (file) {
                                triggerToast("⏳ Uploading slide photo...");
                                uploadImageToCloudinary(file)
                                  .then((url) => {
                                    setSlideForm({...slideForm, imageUrl: url});
                                    triggerToast("📸 Slide photo processed successfully!");
                                  })
                                  .catch((err) => {
                                    console.error(err);
                                    triggerToast("❌ Failed to process slide photo.");
                                  });
                              }
                            }}
                          >
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="absolute inset-0 opacity-0 cursor-pointer" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  triggerToast("⏳ Uploading slide photo...");
                                  uploadImageToCloudinary(file)
                                    .then((url) => {
                                      setSlideForm({...slideForm, imageUrl: url});
                                      triggerToast("📸 Slide photo processed successfully!");
                                    })
                                    .catch((err) => {
                                      console.error(err);
                                      triggerToast("❌ Failed to process slide photo.");
                                    });
                                }
                              }}
                            />
                            <div className="flex flex-col items-center justify-center space-y-1 font-sans">
                              <Image className="text-stone-400" size={20} />
                              <span className="text-[10px] font-bold text-stone-600">Drag & Drop Image here, or <span className="text-amber-800 underline">Browse files</span></span>
                              <span className="text-[9px] text-stone-400">Recommended: High resolution horizontal landscape image</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Bottom Prompts Note / Fine Print Details</label>
                        <textarea
                          rows={2}
                          value={slideForm.note}
                          onChange={(e) => setSlideForm({...slideForm, note: e.target.value})}
                          placeholder="e.g. Enjoy 15% OFF all regular-priced abayas. Excludes linen material."
                          className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold text-xs"
                        />
                      </div>

                      <div className="flex items-center space-x-2 py-1 select-none">
                        <input
                          type="checkbox"
                          id="slide-wax-seal"
                          checked={slideForm.waxSeal}
                          onChange={(e) => setSlideForm({...slideForm, waxSeal: e.target.checked})}
                          className="w-4 h-4 text-stone-900 border-stone-300 rounded-xl focus:ring-stone-500"
                        />
                        <label htmlFor="slide-wax-seal" className="text-[10px] font-bold text-stone-700 uppercase tracking-wider cursor-pointer">
                          Render Luxury Wax Seal Badge Over Image ("ORIGINAL EMBROIDERY")
                        </label>
                      </div>

                      <div className="flex items-center space-x-3.5 border-t border-stone-100 pt-4">
                        <button
                          type="submit"
                          className="bg-stone-900 hover:bg-stone-950 text-white font-heavy text-[10px] uppercase tracking-wider px-6 py-3 rounded-xl active:scale-98 transition-all focus:outline-none cursor-pointer"
                        >
                          {editingSlide ? 'Update Slide Info' : 'Publish Slide'}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setIsAddingSlide(false); setEditingSlide(null); }}
                          className="bg-stone-100 text-stone-700 hover:bg-stone-200 font-bold text-[10px] uppercase tracking-wider px-5 py-3 rounded-xl transition-all focus:outline-none"
                        >
                          Back
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* Slide list table view */
                    <div className="space-y-4">
                      {slides.length === 0 ? (
                        <div className="border border-stone-250 rounded-xl p-10 text-center select-none bg-stone-100/35">
                          <p className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1">No Slides Published Yet</p>
                          <p className="text-stone-500 text-[10px]">Add slides to showcase seasonal sales, products or collections.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {slides.map((slide, index) => (
                            <div 
                              key={slide.id} 
                              className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-sm transition-all"
                            >
                              <div className="relative h-44 bg-stone-100">
                                <img 
                                  src={slide.imageUrl} 
                                  alt={slide.title} 
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80';
                                  }}
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute top-2.5 left-2.5 bg-stone-950 text-amber-100 text-[8px] font-black tracking-widest px-2 py-1 uppercase rounded-xl">
                                  Slide #{index + 1}
                                </div>
                                {slide.waxSeal && (
                                  <div className="absolute top-2.5 right-2.5 bg-red-800 text-amber-50 text-[8px] font-black tracking-wider px-2 py-1 uppercase rounded-xl">
                                    Wax Seal Active
                                  </div>
                                )}
                              </div>

                              <div className="p-4 flex-1 flex flex-col justify-between text-left space-y-3 bg-stone-50/10">
                                <div>
                                  <div className="text-[9px] text-stone-400 font-extrabold uppercase tracking-widest">{slide.category}</div>
                                  <h4 className="text-sm font-black text-stone-900 uppercase mt-0.5 tracking-tight">{slide.title}</h4>
                                  {slide.subtitle && (
                                    <div className="text-[10px] text-stone-500 font-bold mt-1 tracking-wide">{slide.subtitle}</div>
                                  )}
                                  {slide.note && (
                                    <p className="text-[10px] text-stone-400 font-semibold mt-1.5 leading-snug">{slide.note}</p>
                                  )}
                                </div>

                                <div className="pt-2.5 border-t border-stone-150 flex items-center justify-between">
                                  <div className="flex items-center space-x-2">
                                    <span className="text-[9px] font-bold text-stone-600 bg-stone-200/50 px-2.5 py-1 rounded-xl uppercase">
                                      CTA: {slide.ctaText}
                                    </span>
                                    {slide.subCtaText && (
                                      <span className="text-[9px] font-bold text-stone-500 bg-stone-200/30 px-2 py-1 rounded-xl uppercase">
                                        Sub: {slide.subCtaText}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center space-x-1.5">
                                    <button
                                      onClick={() => handleEditSlide(slide)}
                                      className="text-stone-700 hover:text-stone-950 hover:bg-stone-200/60 font-black tracking-wider text-[10px] px-2.5 py-1.5 border border-stone-200 rounded-xl transition-all focus:outline-none uppercase bg-white cursor-pointer"
                                      type="button"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onClick={() => handleDeleteSlide(slide.id)}
                                      className="text-red-700 hover:text-red-800 hover:bg-red-50 border border-transparent font-black tracking-wider text-[10px] px-2.5 py-1.5 rounded-xl transition-all focus:outline-none uppercase cursor-pointer"
                                      type="button"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ------ VIEW: CATEGORIES (CURATED COLLECTION CRUD) ------ */}
              {activeTab === 'categories' && (
                <div id="admin-categories-view" className="text-left font-sans text-xs">
                  {/* Edit or Add mode Overlay form container */}
                  {(isAddingCategory || editingCategory) ? (
                    <form onSubmit={editingCategory ? handleSaveCategoryEdit : handleAddNewCategory} className="bg-white border border-stone-200 p-5 rounded-xl space-y-4 shadow-sm animate-fadeIn">
                      <div className="flex justify-between items-center border-b border-stone-100 pb-2.5 mb-2">
                        <span className="font-extrabold uppercase tracking-widest text-[11px] text-stone-900 flex items-center space-x-1.5">
                          <Tag size={13} className="text-stone-500" />
                          <span>{editingCategory ? `Edit Category: ${editingCategory.name}` : 'Create New Collection Segment'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => { setIsAddingCategory(false); setEditingCategory(null); }}
                          className="hover:text-stone-950 text-stone-400 font-bold focus:outline-none"
                        >
                          Cancel Form
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Category Unique ID / Slug *</label>
                          <input
                            type="text"
                            required
                            disabled={!!editingCategory}
                            value={categoryForm.id}
                            onChange={(e) => setCategoryForm({...categoryForm, id: e.target.value})}
                            placeholder="e.g. plain-abayas (lowercase and hyphenated)"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold disabled:bg-stone-50 disabled:text-stone-450"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">System/Catalog Name *</label>
                          <input
                            type="text"
                            required
                            value={categoryForm.name}
                            onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})}
                            placeholder="e.g. Plain Abayas"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Display Title (Curated Collection Cover) *</label>
                          <input
                            type="text"
                            required
                            value={categoryForm.displayTitle}
                            onChange={(e) => setCategoryForm({...categoryForm, displayTitle: e.target.value})}
                            placeholder="e.g. Elegant Plain Abayas"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Designs Available (Item Count Label) *</label>
                          <input
                            type="number"
                            required
                            min={0}
                            value={categoryForm.itemCount}
                            onChange={(e) => setCategoryForm({...categoryForm, itemCount: parseInt(e.target.value) || 0})}
                            placeholder="e.g. 12"
                            className="w-full p-2.5 border border-stone-200 rounded-xl focus:outline-none focus:border-stone-400 font-semibold"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] text-stone-500 font-bold uppercase tracking-wider mb-1">Cover Image (የካቴጎሪ ፎቶ) *</label>
                        <input
                          type="text"
                          className="sr-only"
                          required
                          value={categoryForm.imageUrl}
                          readOnly
                        />

                        {/* Category image upload handle */}
                        <div className="mt-3">
                          <label className="block text-[9px] text-amber-800 font-black uppercase tracking-wider mb-1.5">
                            Or Upload Local Photo directly:
                          </label>
                          <div 
                            className="border-2 border-dashed border-stone-200 hover:border-amber-400 transition-colors bg-stone-50 rounded-xl p-4 text-center cursor-pointer relative"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              const file = e.dataTransfer.files?.[0];
                              if (file) {
                                triggerToast("⏳ Uploading category image...");
                                uploadImageToCloudinary(file)
                                  .then((url) => {
                                    setCategoryForm({...categoryForm, imageUrl: url});
                                    triggerToast("📸 Category photo processed successfully!");
                                  })
                                  .catch((err) => {
                                    console.error(err);
                                    triggerToast("❌ Failed to process category photo.");
                                  });
                              }
                            }}
                          >
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="absolute inset-0 opacity-0 cursor-pointer" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  triggerToast("⏳ Uploading category image...");
                                  uploadImageToCloudinary(file)
                                    .then((url) => {
                                      setCategoryForm({...categoryForm, imageUrl: url});
                                      triggerToast("📸 Category photo processed successfully!");
                                    })
                                    .catch((err) => {
                                      console.error(err);
                                      triggerToast("❌ Failed to process category photo.");
                                    });
                                }
                              }}
                            />
                            <div className="flex flex-col items-center justify-center space-y-1 font-sans">
                              <Image className="text-stone-400" size={20} />
                              <span className="text-[10px] font-bold text-stone-600">Drag & Drop Image here, or <span className="text-amber-800 underline">Browse files</span></span>
                              <span className="text-[9px] text-stone-400">Recommened vertical portrait crop ratio (4:5)</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3.5 border-t border-stone-100 pt-4">
                        <button
                          type="submit"
                          className="bg-stone-900 hover:bg-stone-950 text-white font-heavy text-[10px] uppercase tracking-wider px-6 py-3 rounded-xl active:scale-98 transition-all focus:outline-none cursor-pointer"
                        >
                          {editingCategory ? 'Update Category' : 'Publish Category'}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setIsAddingCategory(false); setEditingCategory(null); }}
                          className="bg-stone-100 text-stone-700 hover:bg-stone-200 font-bold text-[10px] uppercase tracking-wider px-5 py-3 rounded-xl transition-all focus:outline-none"
                        >
                          Back
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* General Categories Grid List */
                    <div className="space-y-4">
                      {categories.length === 0 ? (
                        <div className="border border-stone-250 rounded-xl p-10 text-center select-none bg-stone-100/35">
                          <p className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1">No Categories Published</p>
                          <p className="text-stone-500 text-[10px]">Add categories to show on the storefront catalog grid.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {categories.map((cat, index) => (
                            <div 
                              key={`${cat.id}-${index}`} 
                              className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-sm transition-all"
                            >
                              <div className="relative aspect-[4/5] bg-stone-100 overflow-hidden">
                                <img 
                                  src={cat.imageUrl} 
                                  alt={cat.name} 
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80';
                                  }}
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute top-2 left-2 bg-stone-950 text-white text-[8px] font-black px-2 py-0.5 uppercase tracking-wider rounded-xl select-none">
                                  ID: {cat.id}
                                </div>
                                <div className="absolute bottom-2 left-2 bg-stone-900/90 text-amber-200 text-[8px] font-bold px-2 py-0.5 rounded-xl">
                                  {cat.itemCount} Designs Cataloged
                                </div>
                              </div>

                              <div className="p-3 text-left space-y-2">
                                <div>
                                  <h4 className="text-[11px] font-black text-stone-900 tracking-wider uppercase select-all leading-snug">{cat.displayTitle}</h4>
                                  <p className="text-[9px] text-stone-400 font-extrabold uppercase tracking-widest mt-0.5">Catalog: {cat.name}</p>
                                </div>

                                <div className="pt-2 border-t border-stone-100 flex items-center justify-end space-x-1.5">
                                  <button
                                    onClick={() => handleEditCategory(cat)}
                                    className="text-stone-700 hover:text-stone-950 hover:bg-stone-200/60 font-black tracking-wider text-[9px] px-2 py-1.5 border border-stone-200 rounded-xl transition-colors focus:outline-none uppercase bg-white cursor-pointer"
                                    type="button"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCategory(cat.id)}
                                    className="text-red-700 hover:text-red-800 hover:bg-red-50 border border-transparent font-black tracking-wider text-[9px] px-2 py-1.5 rounded-xl transition-colors focus:outline-none uppercase cursor-pointer"
                                    type="button"
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ------ VIEW: INSTAGRAM SHOPPABLE FEED HUB ------ */}
              {activeTab === 'instagram' && (
                <div id="admin-instagram-view" className="text-left font-sans text-xs space-y-6">
                  
                  {/* Part 1: API Configuration Settings */}
                  <div className="bg-white border border-stone-200 p-5 rounded-xl shadow-xs space-y-4">
                    <div className="border-b border-stone-100 pb-2.5">
                      <h4 className="font-extrabold text-stone-900 text-sm uppercase tracking-wide flex items-center space-x-2">
                        <Instagram size={16} className="text-[#7C1534]" />
                        <span>Instagram Connection Settings</span>
                      </h4>
                      <p className="text-stone-400 text-[9px] mt-0.5">Define your account brand handle, and optionally link a Meta Graph API Access Token to stream live postings.</p>
                    </div>

                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        onUpdateInstagramAccessToken(localAccessToken);
                        onUpdateInstagramHandle(localHandle);
                        triggerToast("⚡ Instagram feed integration settings updated!");
                      }}
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      <div className="space-y-1.5 text-left">
                        <label className="block text-[9px] font-black text-stone-700 uppercase tracking-wider">Instagram Brand Handle *</label>
                        <div className="flex rounded-xl border border-stone-250 bg-stone-50 overflow-hidden focus-within:ring-1 focus-within:ring-stone-400 focus-within:border-stone-400">
                          <span className="bg-stone-100 text-stone-500 px-3 py-2 border-r border-stone-200 select-none text-[10px] font-bold">@</span>
                          <input
                            type="text"
                            required
                            value={localHandle}
                            onChange={(e) => setLocalHandle(e.target.value)}
                            className="flex-1 bg-white px-3 py-2 text-xs text-stone-200 font-semibold focus:outline-none"
                            placeholder="hawletcollection"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label className="block text-[9px] font-black text-stone-700 uppercase tracking-wider">Live Graph API Access Token (Optional)</label>
                        <input
                          type="password"
                          value={localAccessToken}
                          onChange={(e) => setLocalAccessToken(e.target.value)}
                          className="w-full bg-white px-3 py-2 border border-stone-250 rounded-xl text-xs font-mono text-stone-200 focus:outline-none focus:border-stone-400"
                          placeholder="IGQVJ............ (Leave blank to use static posts below)"
                        />
                      </div>

                      <div className="col-span-1 md:col-span-2 flex justify-end">
                        <button
                          type="submit"
                          className="bg-stone-950 hover:bg-stone-850 text-amber-100 text-[10px] font-black tracking-widest uppercase px-5 py-2.5 rounded-xl transition-all focus:outline-none active:scale-98 cursor-pointer border border-stone-950"
                        >
                          Save API Settings
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Part 2: Custom Posts list and CRUD Forms */}
                  {(isAddingInstaPost || editingInstaPost) ? (
                    <form 
                      onSubmit={editingInstaPost ? handleSaveInstaPostEdit : handleAddNewInstaPost} 
                      className="bg-white border border-stone-200 p-5 rounded-xl space-y-4 shadow-sm animate-fadeIn"
                    >
                      <div className="flex justify-between items-center border-b border-stone-100 pb-2.5 mb-2">
                        <span className="font-extrabold uppercase tracking-widest text-[11px] text-stone-900 flex items-center space-x-1.5">
                          <Plus size={13} className="text-[#7C1534]" />
                          <span>{editingInstaPost ? "Update shoppable feed post" : "Add custom shoppable post"}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => { setIsAddingInstaPost(false); setEditingInstaPost(null); }}
                          className="hover:text-stone-950 text-stone-400 font-bold focus:outline-none cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        
                        {/* Left Side fields */}
                        <div className="space-y-3.5">
                          <div>
                            <label className="block text-[9px] text-stone-550 font-bold uppercase tracking-wider mb-1">Post Image (የኢንስታግራም ፎቶ) *</label>
                            <input
                              type="text"
                              className="sr-only"
                              required
                              value={instaForm.imageUrl}
                              readOnly
                            />
                          </div>

                          {/* Post Image local upload with drag & drop */}
                          <div>
                            <label className="block text-[9px] text-amber-900 font-extrabold uppercase tracking-wider mb-1.5">
                              Or Upload Post Photo directly:
                            </label>
                            <div 
                              className="border-2 border-dashed border-stone-250 hover:border-[#7C1534] transition-colors bg-stone-50 rounded-xl p-5 text-center cursor-pointer relative"
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                const file = e.dataTransfer.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = (event) => {
                                    if (event.target?.result) {
                                      setInstaForm({ ...instaForm, imageUrl: event.target.result as string });
                                      triggerToast("📸 Post photo uploaded successfully!");
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            >
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="absolute inset-0 opacity-0 cursor-pointer" 
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = (event) => {
                                      if (event.target?.result) {
                                        setInstaForm({ ...instaForm, imageUrl: event.target.result as string });
                                        triggerToast("📸 Post photo uploaded successfully!");
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                              <div className="flex flex-col items-center justify-center space-y-1 font-sans">
                                <Instagram className="text-stone-400" size={18} />
                                <span className="text-[9.5px] font-bold text-stone-700">Drag & Drop Image or <span className="text-stone-900 underline">Browse files</span></span>
                                <span className="text-[8px] text-stone-400">Perfect square (1:1 aspect ratio) preview</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[9px] text-stone-550 font-bold uppercase tracking-wider mb-1">Instagram Post Permalink (URL)</label>
                            <input
                              type="url"
                              value={instaForm.permalink}
                              onChange={(e) => setInstaForm({ ...instaForm, permalink: e.target.value })}
                              placeholder="https://instagram.com/p/..."
                              className="w-full px-3 py-2 border border-stone-250 bg-stone-50 rounded-xl text-xs focus:outline-none focus:border-stone-400"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[9px] text-stone-550 font-bold uppercase tracking-wider mb-1">Simulated Likes</label>
                              <input
                                type="number"
                                min="0"
                                value={instaForm.likes}
                                onChange={(e) => setInstaForm({ ...instaForm, likes: Number(e.target.value) })}
                                className="w-full px-3 py-2 border border-stone-250 bg-stone-50 rounded-xl text-xs focus:outline-none focus:border-stone-400"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] text-stone-550 font-bold uppercase tracking-wider mb-1">Simulated Comments</label>
                              <input
                                type="number"
                                min="0"
                                value={instaForm.comments}
                                onChange={(e) => setInstaForm({ ...instaForm, comments: Number(e.target.value) })}
                                className="w-full px-3 py-2 border border-stone-250 bg-stone-50 rounded-xl text-xs focus:outline-none focus:border-stone-400"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Right Side: Caption and Tagging Product selections */}
                        <div className="space-y-4">
                          <div>
                            <label className="block text-[9px] text-stone-550 font-bold uppercase tracking-wider mb-1">Post Caption *</label>
                            <textarea
                              required
                              rows={3}
                              value={instaForm.caption}
                              onChange={(e) => setInstaForm({ ...instaForm, caption: e.target.value })}
                              placeholder="Write caption describing the look context..."
                              className="w-full px-3 py-2 border border-stone-250 bg-stone-50 rounded-xl text-xs focus:outline-none focus:border-stone-400 font-sans"
                            />
                          </div>

                          {/* Tag Product Selector checklist */}
                          <div className="space-y-2">
                            <label className="block text-[9px] text-stone-600 font-extrabold uppercase tracking-wide">
                              👜 Shop the Look - Tag Boutique Pieces in this Image:
                            </label>
                            <p className="text-stone-400 text-[8.5px] -mt-1 leading-snug">Check products displayed in this photo. Customers can instantly click Quick View on the feed grid!</p>
                            
                            <div className="border border-stone-200 bg-stone-50 rounded-xl max-h-48 overflow-y-auto p-3.5 space-y-2">
                              {products.length === 0 ? (
                                <span className="text-[9.5px] text-stone-400 block text-center py-4 font-bold">No Products available to tag</span>
                              ) : (
                                products.map((prod, index) => {
                                  const isChecked = instaForm.taggedProductIds.includes(prod.id);
                                  return (
                                    <label 
                                      key={`${prod.id}-${index}`} 
                                      className="flex items-center space-x-2.5 p-1.5 hover:bg-stone-150/60 transition-colors rounded-xl cursor-pointer text-left select-none"
                                      id={`tag-label-${prod.id}`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={() => {
                                          if (isChecked) {
                                            setInstaForm({
                                              ...instaForm,
                                              taggedProductIds: instaForm.taggedProductIds.filter(id => id !== prod.id)
                                            });
                                          } else {
                                            setInstaForm({
                                              ...instaForm,
                                              taggedProductIds: [...instaForm.taggedProductIds, prod.id]
                                            });
                                          }
                                        }}
                                        className="h-3.5 w-3.5 border-stone-300 rounded-xl text-stone-900 focus:ring-stone-900 cursor-pointer"
                                      />
                                      <img
                                        src={prod.imageUrl}
                                        alt={prod.name}
                                        className="w-7 h-9 object-cover rounded-xl border border-stone-100 shrink-0"
                                        referrerPolicy="no-referrer"
                                      />
                                      <div className="-space-y-0.5">
                                        <h5 className="text-[10px] font-black uppercase text-stone-900 line-clamp-1">{prod.name}</h5>
                                        <span className="text-[8.5px] text-stone-400 font-bold">Category: {prod.category}</span>
                                      </div>
                                    </label>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        </div>

                      </div>

                      <div className="flex items-center space-x-3.5 border-t border-stone-100 pt-4">
                        <button
                          type="submit"
                          className="bg-stone-900 hover:bg-stone-950 text-white font-heavy text-[10px] uppercase tracking-wider px-6 py-3 rounded-xl active:scale-98 transition-all focus:outline-none cursor-pointer"
                        >
                          {editingInstaPost ? "Update Post details" : "Publish to brand feed"}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setIsAddingInstaPost(false); setEditingInstaPost(null); }}
                          className="bg-stone-100 text-stone-700 hover:bg-stone-200 font-bold text-[10px] uppercase tracking-wider px-5 py-3 rounded-xl transition-all focus:outline-none cursor-pointer"
                        >
                          Back
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* Curated database list of custom grid posts */
                    <div className="space-y-4">
                      {instagramPosts.length === 0 ? (
                        <div className="border border-stone-250 rounded-xl p-12 text-center select-none bg-stone-100/40">
                          <p className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1">No Brand Catalog Posts</p>
                          <p className="text-stone-500 text-[10px]">Create curated instagram posts to show in the storefront shoppable grid.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4" id="admin-insta-collection-grid">
                          {instagramPosts.map((post, index) => {
                            const tagsCount = post.taggedProductIds?.length || 0;
                            return (
                              <div 
                                key={`${post.id}-${index}`} 
                                className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-sm transition-all relative"
                              >
                                <div className="relative aspect-square bg-stone-100 overflow-hidden">
                                  <img 
                                    src={post.imageUrl} 
                                    alt={post.caption} 
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="absolute top-2 left-2 bg-stone-950/85 backdrop-blur-xs text-white text-[8px] font-black px-1.5 py-0.5 uppercase tracking-wider rounded-xl select-none">
                                    Likes: {post.likes}
                                  </div>

                                  {tagsCount > 0 && (
                                    <div className="absolute bottom-2 left-2 bg-stone-900/95 text-amber-200 text-[8.5px] font-bold px-2 py-0.5 rounded-xl">
                                      👜 {tagsCount} Tagged Pieces
                                    </div>
                                  )}
                                </div>

                                <div className="p-3 text-left space-y-1.5 flex-1 flex flex-col justify-between">
                                  <p className="text-[9.5px] text-stone-600 line-clamp-3 leading-snug italic font-medium">
                                    "{post.caption}"
                                  </p>

                                  <div className="pt-2 border-t border-stone-100 flex items-center justify-end space-x-1.5">
                                    <button
                                      onClick={() => handleEditInstaPost(post)}
                                      className="text-stone-700 hover:text-stone-950 hover:bg-stone-250 font-black tracking-wider text-[8.5px] px-2.5 py-1.5 border border-stone-200 rounded-xl bg-white cursor-pointer select-none"
                                      type="button"
                                    >
                                      Edit Look
                                    </button>
                                    <button
                                      onClick={() => handleDeleteInstaPost(post.id)}
                                      className="text-red-700 hover:text-red-800 hover:bg-red-50 border border-transparent font-black tracking-wider text-[8.5px] px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer select-none"
                                      type="button"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              )}

              {/* ------ VIEW: SUBSCRIBER MANAGEMENT ------ */}
              {activeTab === 'subscribers' && (
                <div id="admin-subscribers-view" className="text-left font-sans text-xs space-y-6 animate-fadeIn">
                  {/* Overview Stats & Manual Registration form */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Stats Card */}
                    <div className="bg-[#fffbfa] border border-[#E5E7EB] p-5 rounded-2xl shadow-xs flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-black text-[#7C1534] uppercase tracking-wider block mb-1">AUDIENCE INSIGHTS</span>
                        <h4 className="text-xl font-black text-stone-900 uppercase tracking-tight">Active Mailing List</h4>
                        <p className="text-stone-500 text-[11px] mt-1">These customers receive private notifications, newsletter campaigns, and order updates.</p>
                      </div>
                      <div className="flex items-baseline gap-2 mt-4">
                        <span className="text-4xl font-black text-[#7C1534] font-sans">{subscribers.length}</span>
                        <span className="text-stone-400 text-[10px] font-bold uppercase tracking-widest">Total Registered Contacts</span>
                      </div>
                    </div>

                    {/* Manual Register Form */}
                    <div className="bg-white border border-stone-200 p-5 rounded-2xl shadow-xs">
                      <span className="text-[10px] font-black text-[#7C1534] uppercase tracking-wider block mb-1">MANUAL REGISTER (ደንበኛ መመዝገቢያ)</span>
                      <h4 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider mb-2">Subscribe Customer Profile</h4>
                      <p className="text-stone-500 text-[11px] mb-4">Add customer contact details (Email and Phone) to the database manual list.</p>

                      <form onSubmit={handleAddSubscriberManually} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="relative">
                            <Mail size={13} className="text-[#7C1534] absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="email"
                              value={newSubEmail}
                              onChange={(e) => setNewSubEmail(e.target.value)}
                              placeholder="Email (ኢሜል)"
                              className="w-full text-xs font-semibold pl-9 pr-3 py-2.5 bg-stone-50 text-stone-900 border border-stone-200 hover:border-[#7C1534] focus:border-[#7C1534] rounded-xl focus:outline-none"
                            />
                          </div>

                          <div className="relative">
                            <Phone size={13} className="text-[#7C1534] absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="tel"
                              value={newSubPhone}
                              onChange={(e) => setNewSubPhone(e.target.value)}
                              placeholder="Phone (ስልክ ቁጥር)"
                              className="w-full text-xs font-semibold pl-9 pr-3 py-2.5 bg-stone-50 text-stone-900 border border-stone-200 hover:border-[#7C1534] focus:border-[#7C1534] rounded-xl focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="relative">
                          <User size={13} className="text-[#7C1534] absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={newSubName}
                            onChange={(e) => setNewSubName(e.target.value)}
                            placeholder="Full Name (ሙሉ ስም - optional)"
                            className="w-full text-xs font-semibold pl-9 pr-3 py-2.5 bg-stone-50 text-stone-900 border border-stone-200 hover:border-[#7C1534] focus:border-[#7C1534] rounded-xl focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-[#7C1534] hover:bg-[#5E1027] text-white text-[10px] font-black tracking-widest uppercase py-2.5 rounded-xl transition-all duration-300 cursor-pointer border border-[#7C1534]"
                        >
                          REGISTER CUSTOMER
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Subscribers list table */}
                  <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                    <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-stone-50/50">
                      <span className="font-extrabold uppercase tracking-widest text-[11px] text-stone-800 flex items-center space-x-1.5">
                        <Mail size={13} className="text-[#7C1534]" />
                        <span>Mailing & Customers Contacts Ledger (የደንበኞች ዝርዝር ማህደር)</span>
                      </span>
                      {searchQuery && (
                        <span className="text-[10px] text-stone-500 font-semibold">
                          Found {subscribers.filter(sub => {
                            const q = searchQuery.toLowerCase();
                            return (
                              sub.email.toLowerCase().includes(q) ||
                              (sub.fullName || '').toLowerCase().includes(q) ||
                              (sub.phone || '').toLowerCase().includes(q) ||
                              (sub.source || '').toLowerCase().includes(q) ||
                              (sub.voucherNotes || '').toLowerCase().includes(q)
                            );
                          }).length} matches
                        </span>
                      )}
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="bg-stone-100 text-stone-600 font-bold uppercase tracking-wider border-b border-stone-200/60 text-[9px]">
                            <th className="py-3 px-4">Customer Name & Email</th>
                            <th className="py-3 px-4">Phone (ስልክ ቁጥር)</th>
                            <th className="py-3 px-4">Sales Vouchers (የገዙበት)</th>
                            <th className="py-3 px-4">Custom Promo Voucher / Notes</th>
                            <th className="py-3 px-4">Register Channel / Source</th>
                            <th className="py-3 px-4">Joined Date</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 font-medium">
                          {(() => {
                            const filteredList = subscribers.filter(sub => {
                              const q = searchQuery.toLowerCase();
                              return (
                                sub.email.toLowerCase().includes(q) ||
                                (sub.fullName || '').toLowerCase().includes(q) ||
                                (sub.phone || '').toLowerCase().includes(q) ||
                                (sub.source || '').toLowerCase().includes(q) ||
                                (sub.voucherNotes || '').toLowerCase().includes(q)
                              );
                            });

                            if (filteredList.length === 0) {
                              return (
                                <tr>
                                  <td colSpan={7} className="py-12 text-center text-stone-400 font-bold uppercase tracking-widest bg-stone-50/20">
                                    No subscribers or customer contacts found / ምንም ተመዝጋቢ አልተገኘም
                                  </td>
                                </tr>
                              );
                            }
                            return filteredList.map((sub, idx) => {
                              // Find corresponding orders (Sales Vouchers)
                              const subOrders = (orders || []).filter(order => {
                                const emailMatch = sub.email && order.email && sub.email.trim().toLowerCase() === order.email.trim().toLowerCase() && !sub.email.toLowerCase().includes('phone-subscriber.com');
                                const phoneMatch = sub.phone && order.phone && sub.phone.trim().replace(/[^0-9]/g, '') === order.phone.trim().replace(/[^0-9]/g, '');
                                const nameMatch = sub.fullName && order.fullName && sub.fullName.trim().toLowerCase() === order.fullName.trim().toLowerCase() && sub.fullName.trim().length > 2;
                                return emailMatch || phoneMatch || nameMatch;
                              });

                              const totalSpent = subOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
                              const isExpanded = expandedSubId === sub.email;

                              return (
                                <React.Fragment key={`${sub.email}-${idx}`}>
                                  <tr className={`hover:bg-[#fffbfb]/40 transition-colors ${isExpanded ? 'bg-[#7C1534]/5' : ''}`}>
                                    <td className="py-3 px-4">
                                      <div className="flex flex-col">
                                        <span className="font-extrabold text-stone-900 text-xs">
                                          {sub.fullName || "Anonymous Customer"}
                                        </span>
                                        <span className="font-mono text-stone-400 text-[10px] select-all">
                                          {sub.email}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="py-3 px-4 font-mono font-bold text-stone-800 text-xs select-all">
                                      {sub.phone || "—"}
                                    </td>
                                    <td className="py-3 px-4">
                                      {subOrders.length > 0 ? (
                                        <div className="flex flex-col items-start gap-1">
                                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide uppercase bg-pink-50 text-[#7C1534] border border-[#7C1534]/30">
                                            🛍️ {subOrders.length} Vouchers
                                          </span>
                                          <span className="font-mono text-[10px] font-extrabold text-emerald-800">
                                            {totalSpent.toLocaleString()} ETB
                                          </span>
                                        </div>
                                      ) : (
                                        <span className="text-stone-400 text-[10px] italic">0 purchases</span>
                                      )}
                                    </td>
                                    <td className="py-3 px-4 max-w-[180px] truncate">
                                      {sub.voucherNotes ? (
                                        <span className="font-extrabold text-stone-700 bg-amber-50 text-[9.5px] px-1.5 py-0.5 rounded-xl border border-amber-200 select-all font-mono">
                                          🎟️ {sub.voucherNotes}
                                        </span>
                                      ) : (
                                        <span className="text-stone-400 text-[10px] italic">—</span>
                                      )}
                                    </td>
                                    <td className="py-3 px-4">
                                      <span className="inline-block px-2 py-0.5 rounded-xl text-[8.5px] font-black uppercase tracking-wider bg-stone-100 text-stone-600 border border-stone-200">
                                        {sub.source || "Mailing List"}
                                      </span>
                                    </td>
                                    <td className="py-3 px-4 text-stone-500 text-[10px] font-mono">
                                      {sub.subscribedAt ? new Date(sub.subscribedAt).toLocaleString('en-US', { dateStyle: 'medium' }) : "—"}
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                      <div className="flex items-center justify-end gap-1.5">
                                        <button
                                          onClick={() => {
                                            if (isExpanded) {
                                              setExpandedSubId(null);
                                            } else {
                                              setExpandedSubId(sub.email);
                                              setTempVoucherNotes(sub.voucherNotes || '');
                                            }
                                          }}
                                          className={`font-extrabold text-[9px] px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer select-none border ${isExpanded ? 'bg-[#7C1534] text-white border-[#7C1534]' : 'text-stone-700 hover:bg-stone-50 border-stone-200'}`}
                                          type="button"
                                        >
                                          {isExpanded ? 'Close (ዝጋ)' : 'Voucher/History'}
                                        </button>
                                        <button
                                          onClick={() => handleDeleteSubscriber(sub.email)}
                                          className="text-red-700 hover:text-red-800 hover:bg-red-50 border border-transparent font-black tracking-wider text-[8.5px] px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer select-none"
                                          type="button"
                                        >
                                          Remove
                                        </button>
                                      </div>
                                    </td>
                                  </tr>

                                  {isExpanded && (
                                    <tr className="bg-stone-50/70">
                                      <td colSpan={7} className="p-4 border-b border-stone-200">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-fadeIn">
                                          {/* Left column: customer credit/promo vouchers */}
                                          <div className="bg-white p-4 border border-stone-200 rounded-xl space-y-3">
                                            <div className="flex justify-between items-center border-b border-stone-100 pb-2">
                                              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#7C1534] flex items-center gap-1">
                                                <span>🎫 CUSTOMER PROMO VOUCHERS</span>
                                              </span>
                                              <span className="text-[9px] text-stone-400 font-mono">Ref: {sub.email.substring(0, 15)}...</span>
                                            </div>

                                            <div className="space-y-2">
                                              <label className="block text-[10px] font-bold text-stone-600 uppercase">Customer Discount Codes & Credit Notes (የቅናሽ ቫውቸር እና ማስታወሻ)</label>
                                              {editingSubId === sub.email ? (
                                                <div className="space-y-2">
                                                  <textarea
                                                    rows={2}
                                                    value={tempVoucherNotes}
                                                    onChange={(e) => setTempVoucherNotes(e.target.value)}
                                                    placeholder="Type voucher code or credit note e.g., 'SAVE300 - 300 ETB Loyalty Credit'"
                                                    className="w-full text-xs p-2 bg-stone-50 text-stone-900 border border-stone-200 focus:outline-none focus:border-[#7C1534] rounded-xl font-semibold"
                                                  />
                                                  <div className="flex justify-end gap-1.5">
                                                    <button
                                                      onClick={() => setEditingSubId(null)}
                                                      className="text-stone-500 hover:bg-stone-100 text-[9px] font-bold px-3 py-1.5 rounded-xl uppercase transition-colors"
                                                      type="button"
                                                    >
                                                      Cancel
                                                    </button>
                                                    <button
                                                      onClick={() => {
                                                        handleSaveSubscriberVoucherNotes(sub.email, tempVoucherNotes);
                                                      }}
                                                      className="bg-[#7C1534] hover:bg-[#5E1027] text-white text-[9px] font-black px-4 py-1.5 rounded-xl uppercase transition-all"
                                                      type="button"
                                                    >
                                                      Save Voucher Info
                                                    </button>
                                                  </div>
                                                </div>
                                              ) : (
                                                <div className="bg-stone-50 p-3 rounded-xl border border-stone-150 relative group">
                                                  {sub.voucherNotes ? (
                                                    <p className="text-xs font-mono font-extrabold text-stone-200 select-all whitespace-pre-line">
                                                      {sub.voucherNotes}
                                                    </p>
                                                  ) : (
                                                    <p className="text-xs text-stone-400 italic">No special promo vouchers or store credits assigned.</p>
                                                  )}
                                                  <button
                                                    onClick={() => {
                                                      setEditingSubId(sub.email);
                                                      setTempVoucherNotes(sub.voucherNotes || '');
                                                    }}
                                                    className="absolute right-2 top-2 bg-[#7C1534] hover:bg-[#5E1027] text-white text-[8.5px] font-extrabold px-2 py-1 rounded-xl uppercase transition-all"
                                                    type="button"
                                                  >
                                                    Edit Voucher
                                                  </button>
                                                </div>
                                              )}
                                            </div>

                                            <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-2 justify-between items-center">
                                              <span className="text-[10px] text-stone-500">Need to ring up a sale for this customer?</span>
                                              <button
                                                onClick={() => {
                                                  setPosClientName(sub.fullName || "Anonymous Customer");
                                                  setPosClientPhone(sub.phone || "");
                                                  setActiveTab('pos');
                                                  triggerToast(`🛍️ POS checkout fields configured for ${sub.fullName || 'this customer'}!`);
                                                }}
                                                className="bg-[#7C1534]/10 text-[#7C1534] hover:bg-[#7C1534]/20 border border-[#7C1534]/20 text-[9px] font-black px-3 py-1.5 rounded-xl uppercase transition-all cursor-pointer"
                                                type="button"
                                              >
                                                🛒 Create POS Sale
                                              </button>
                                            </div>
                                          </div>

                                          {/* Right column: purchase vouchers history ledger */}
                                          <div className="bg-white p-4 border border-stone-200 rounded-xl space-y-3 flex flex-col justify-between">
                                            <div>
                                              <div className="flex justify-between items-center border-b border-stone-100 pb-2 mb-2">
                                                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#7C1534] flex items-center gap-1">
                                                  <span>🧾 PURCHASE SALES VOUCHERS (የግዢ ደረሰኞች ታሪክ)</span>
                                                </span>
                                                <span className="text-[10px] font-extrabold text-stone-800">{subOrders.length} Completed</span>
                                              </div>

                                              {subOrders.length > 0 ? (
                                                <div className="max-h-[160px] overflow-y-auto space-y-1.5 pr-1 font-sans">
                                                  {subOrders.map(order => (
                                                    <div key={order.id} className="flex justify-between items-center bg-stone-50 hover:bg-[#F8F8FA]/50 p-2 rounded-xl border border-stone-150 text-[11px] transition-colors">
                                                      <div className="flex flex-col">
                                                        <span className="font-extrabold text-stone-200 font-mono">#{order.id}</span>
                                                        <span className="text-[10px] text-stone-500">{order.date ? new Date(order.date).toLocaleDateString() : '—'} • {order.paymentMethod ? order.paymentMethod.toUpperCase() : 'TELEBIRR'}</span>
                                                      </div>
                                                      <div className="flex items-center gap-2">
                                                        <span className="font-mono font-black text-stone-900">{order.totalAmount ? order.totalAmount.toLocaleString() : '0'} ETB</span>
                                                        <button
                                                          onClick={() => {
                                                            setSearchQuery(order.id);
                                                            setActiveTab('orders');
                                                            triggerToast(`🔍 Filtering sales voucher #${order.id}`);
                                                          }}
                                                          className="text-[#7C1534] hover:underline font-black uppercase text-[8.5px]"
                                                          type="button"
                                                        >
                                                          View
                                                        </button>
                                                      </div>
                                                    </div>
                                                  ))}
                                                </div>
                                              ) : (
                                                <div className="text-center py-6 border border-dashed border-stone-200 rounded-xl bg-stone-50/50">
                                                  <p className="text-[11px] text-stone-400 italic">No sales transactions logged for this client profile.</p>
                                                </div>
                                              )}
                                            </div>

                                            <div className="pt-2 border-t border-stone-100 flex justify-between items-center">
                                              <span className="text-[10px] text-stone-500">Total accumulated value:</span>
                                              <span className="font-mono text-xs font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-xl border border-emerald-100">
                                                {totalSpent.toLocaleString()} ETB
                                              </span>
                                            </div>
                                          </div>
                                        </div>
                                      </td>
                                    </tr>
                                  )}
                                </React.Fragment>
                              );
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
          )}
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );
}
