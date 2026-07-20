/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, SlidersHorizontal, ArrowUpDown, Heart, X, ShoppingBag, Grid, Eye, AlertCircle, ChevronUp, ChevronDown } from 'lucide-react';

import { Product, CartItem, Review, BlogPost, HeroSlide, Category, InstagramPost } from './types';
import { TRANSLATIONS, Language } from './translations';

import Navbar from './components/Navbar';
import AnnouncementBar from './components/AnnouncementBar';
import { observeAuthState, UserProfile } from './authService';
import AuthModal from './components/AuthModal';
import ValueProps from './components/ValueProps';
import HeroCarousel from './components/HeroCarousel';
import CategoriesGrid from './components/CategoriesGrid';
import ProductCard from './components/ProductCard';
import ProductQuickView from './components/ProductQuickView';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import AboutSection from './components/AboutSection';
import ReviewsSection from './components/ReviewsSection';
import BlogSection from './components/BlogSection';
import InstagramFeed from './components/InstagramFeed';
import Newsletter from './components/Newsletter';
import SubscribePopup from './components/SubscribePopup';
import Footer from './components/Footer';
import AdminPanelModal from './components/AdminPanelModal';
import { setActiveCloudinaryConfig } from './cloudinaryService';

import { 
  testConnection, 
  seedFirestoreIfEmpty, 
  subscribeToCollection, 
  subscribeToDocument, 
  subscribeToCart, 
  subscribeToWishlist,
  saveProduct,
  deleteProduct,
  saveCategory,
  deleteCategory,
  saveReview,
  deleteReview,
  saveBlogPost,
  deleteBlogPost,
  saveHeroSlide,
  deleteHeroSlide,
  saveOrder,
  deleteOrder,
  saveInquiry,
  deleteInquiry,
  saveUserCart,
  saveUserWishlist,
  saveGeneralSettings,
  saveInstagramSettings,
  saveStoreConfig,
  saveSubscriber
} from './firestoreService';

export default function App() {
  // --- Connection & Sync Status States ---
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'offline' | 'error'>('connecting');
  const [isOnline, setIsOnline] = useState<boolean>(typeof window !== 'undefined' ? window.navigator.onLine : true);

  // --- Device ID for Guest users ---
  const [deviceId] = useState<string>(() => {
    try {
      let id = localStorage.getItem('abayatopia_device_id');
      if (!id) {
        id = 'device_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
        localStorage.setItem('abayatopia_device_id', id);
      }
      return id;
    } catch {
      return 'device_temp_' + Date.now();
    }
  });

  // Authentication & Toast states
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  // Scroll up & down tracking state
  const [showScrollButtons, setShowScrollButtons] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollButtons(true);
      } else {
        setShowScrollButtons(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
  };

  // --- Real-time Firestore State Management ---
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [postsList, setPostsList] = useState<BlogPost[]>([]);
  const [slidesList, setSlidesList] = useState<HeroSlide[]>([]);
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [inquiriesList, setInquiriesList] = useState<any[]>([]);

  // Loading tracking for real-time Firebase Firestore subscriptions
  const [loadedCollections, setLoadedCollections] = useState<Record<string, boolean>>({
    products: false,
    categories: false,
    reviews: false,
    blogs: false,
    slides: false,
    generalSettings: false,
    instagramSettings: false,
  });

  // Fail-safe timeout for loading to prevent infinite loading state on network errors
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadedCollections((prev) => {
        const updated = { ...prev };
        Object.keys(updated).forEach((key) => {
          updated[key] = true;
        });
        return updated;
      });
    }, 4000);
    return () => clearTimeout(timer);
  }, []);
  
  const [socialLinks, setSocialLinks] = useState<{ instagram: string; facebook: string; tiktok: string; imo?: string }>({
    instagram: "https://www.instagram.com/reel/DS68o7DDUOG/?igsh=MTAwZWplZ2NubWN2YQ==",
    facebook: "https://www.facebook.com/share/r/1H81qaGfBg/",
    tiktok: "https://vm.tiktok.com/ZSCewesYF/",
    imo: ""
  });
  const [telegramRecipient, setTelegramRecipient] = useState<string>("meymunamohammed");
  const [cbeAccount, setCbeAccount] = useState<string>("1000551234567");
  const [telebirrNumber, setTelebirrNumber] = useState<string>("0912345678");
  const [logoUrl, setLogoUrl] = useState<string>("/src/assets/images/hawlet_new_logo_1782190913429.jpg");
  
  const [instagramPosts, setInstagramPosts] = useState<InstagramPost[]>([]);
  const [instagramAccessToken, setInstagramAccessToken] = useState<string>("");
  const [instagramHandle, setInstagramHandle] = useState<string>("hawletcollection");
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(5);

  // Online status listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setConnectionStatus('connected');
    };
    const handleOffline = () => {
      setIsOnline(false);
      setConnectionStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Firebase initial test connection & data seeding
  useEffect(() => {
    let active = true;

    async function initFirebase() {
      setConnectionStatus('connecting');
      try {
        const isConnected = await testConnection();
        if (!active) return;
        if (isConnected) {
          setConnectionStatus('connected');
          await seedFirestoreIfEmpty();
        } else {
          setConnectionStatus('error');
        }
      } catch (err) {
        if (active) setConnectionStatus('error');
      }
    }

    initFirebase();
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to public collections & configuration documents in real-time
  useEffect(() => {
    // 1. Products Catalog
    const unsubProducts = subscribeToCollection<Product>('products', (data) => {
      if (data) {
        setProductsList(data);
      }
      setLoadedCollections((prev) => ({ ...prev, products: true }));
    });

    // 2. Categories
    const unsubCategories = subscribeToCollection<Category>('categories', (data) => {
      if (data) {
        setCategoriesList(data);
      }
      setLoadedCollections((prev) => ({ ...prev, categories: true }));
    });

    // 3. Customer Reviews
    const unsubReviews = subscribeToCollection<Review>('reviews', (data) => {
      if (data) {
        const sorted = [...data].sort((a, b) => b.date.localeCompare(a.date));
        setReviews(sorted);
      }
      setLoadedCollections((prev) => ({ ...prev, reviews: true }));
    });

    // 4. Blog Posts
    const unsubBlogs = subscribeToCollection<BlogPost>('blogs', (data) => {
      if (data) {
        setPostsList(data);
      }
      setLoadedCollections((prev) => ({ ...prev, blogs: true }));
    });

    // 5. Hero Carousel Slides
    const unsubSlides = subscribeToCollection<HeroSlide>('slides', (data) => {
      if (data) {
        setSlidesList(data);
      }
      setLoadedCollections((prev) => ({ ...prev, slides: true }));
    });

    // 8. General Boutique Configurations
    const unsubGeneral = subscribeToDocument<any>('settings', 'general', (data) => {
      if (data) {
        if (data.socialLinks) setSocialLinks(data.socialLinks);
        if (data.telegramRecipient) setTelegramRecipient(data.telegramRecipient);
        if (data.cbeAccount) setCbeAccount(data.cbeAccount);
        if (data.telebirrNumber) setTelebirrNumber(data.telebirrNumber);
        if (data.logoUrl) setLogoUrl(data.logoUrl);
        if (data.lowStockThreshold !== undefined) setLowStockThreshold(data.lowStockThreshold);
        if (data.cloudinaryConfig) {
          localStorage.setItem("hawlet_cloudinary_config", JSON.stringify(data.cloudinaryConfig));
          setActiveCloudinaryConfig(data.cloudinaryConfig);
        }
      }
      setLoadedCollections((prev) => ({ ...prev, generalSettings: true }));
    });

    // 9. Instagram Feed Settings
    const unsubInsta = subscribeToDocument<any>('settings', 'instagram', (data) => {
      if (data) {
        if (data.posts) setInstagramPosts(data.posts);
        if (data.accessToken !== undefined) setInstagramAccessToken(data.accessToken);
        if (data.handle) setInstagramHandle(data.handle);
      }
      setLoadedCollections((prev) => ({ ...prev, instagramSettings: true }));
    });

    return () => {
      unsubProducts();
      unsubCategories();
      unsubReviews();
      unsubBlogs();
      unsubSlides();
      unsubGeneral();
      unsubInsta();
    };
  }, []);

  // Subscribe to secure admin-only collections in real-time
  useEffect(() => {
    const isPasscodeAuthed = typeof window !== 'undefined' && sessionStorage.getItem('abayatopia_admin_authed') === 'true';
    const isFirebaseAdmin = currentUser?.role === 'admin' || currentUser?.email === 'meymunamohammed85353@gmail.com' || currentUser?.email === 'meymunamohammed853@gmail.com';

    if (!isFirebaseAdmin && !isPasscodeAuthed) {
      setOrdersList([]);
      setInquiriesList([]);
      return;
    }

    // 6. Orders Ledger
    const unsubOrders = subscribeToCollection<any>('orders', (data) => {
      if (data) {
        setOrdersList(data);
      }
    });

    // 7. Contact Inquiries / VIP Leads
    const unsubInquiries = subscribeToCollection<any>('inquiries', (data) => {
      if (data) {
        setInquiriesList(data);
      }
    });

    return () => {
      unsubOrders();
      unsubInquiries();
    };
  }, [currentUser, adminOpen]);

  // Cart and Wishlist subscription (tied in real-time to User ID or Device ID)
  useEffect(() => {
    const activeCartId = currentUser ? currentUser.uid : `guest_${deviceId}`;

    const unsubCart = subscribeToCart(activeCartId, (items) => {
      setCart(items);
    });

    const unsubWishlist = subscribeToWishlist(activeCartId, (items) => {
      setWishlist(items);
    });

    return () => {
      unsubCart();
      unsubWishlist();
    };
  }, [currentUser, deviceId]);

  // Listen to client-specific placed orders for status change notifications
  useEffect(() => {
    let stored;
    try {
      stored = localStorage.getItem('abayatopia_client_orders');
    } catch {
      return;
    }
    if (!stored) return;
    
    let list: Array<{ id: string; status: string }> = [];
    try {
      list = JSON.parse(stored);
    } catch {
      return;
    }
    
    if (list.length === 0) return;

    // Set up a real-time listener for each of the customer's orders
    const unsubs = list.map(item => {
      return subscribeToDocument<any>('orders', item.id, (updatedOrder) => {
        if (updatedOrder && updatedOrder.status !== item.status) {
          // Status has changed! Notify user with a friendly, polished toast
          triggerToast(`🔔 Order #${item.id} status updated to: ${updatedOrder.status}!`);
          // Update local status to avoid duplicate toasts
          try {
            const currStored = localStorage.getItem('abayatopia_client_orders');
            const currList = currStored ? JSON.parse(currStored) : [];
            const idx = currList.findIndex((o: any) => o.id === item.id);
            if (idx > -1) {
              currList[idx].status = updatedOrder.status;
              localStorage.setItem('abayatopia_client_orders', JSON.stringify(currList));
            }
          } catch (e) {}
        }
      });
    });

    return () => {
      unsubs.forEach(unsub => {
        try {
          unsub();
        } catch {}
      });
    };
  }, [ordersList]);

  // --- Filter and Navigation State Controllers ---
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured'); // 'featured' | 'price-low' | 'price-high' | 'rating'
  
  // Translation state
  const [lang, setLang] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem('abayatopia_lang');
      return (stored === 'am' || stored === 'en') ? stored : 'en';
    } catch {
      return 'en';
    }
  });

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    try {
      localStorage.setItem('abayatopia_lang', newLang);
    } catch {}
  };

  // Dialog visibility controls
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Check for product ID in URL to enable direct deep-linking when shared links are clicked
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const productIdParam = params.get('product');
      if (productIdParam && productsList.length > 0) {
        const matched = productsList.find(p => String(p.id) === String(productIdParam));
        if (matched) {
          setQuickViewProduct(matched);
        }
      }
    } catch (_) {}
  }, [productsList]);

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = observeAuthState((profile) => {
      setCurrentUser(profile);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (toastMsg) {
      const timer = setTimeout(() => {
        setToastMsg(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toastMsg]);

  // VIP Customer Lead Registration State (Prompt recurring 10s if closed until registered)
  const [isRegistered, setIsRegistered] = useState<boolean>(() => {
    try {
      return localStorage.getItem('abayatopia_customer_registered') === 'true';
    } catch {
      return false;
    }
  });
  const [showRegModal, setShowRegModal] = useState<boolean>(false);
  const [leadName, setLeadName] = useState('');
  const [leadContact, setLeadContact] = useState('');

  // Initial trigger after loading the boutique
  useEffect(() => {
    if (isRegistered) return;
    const initialTimer = setTimeout(() => {
      setShowRegModal(true);
    }, 4000);
    return () => clearTimeout(initialTimer);
  }, [isRegistered]);

  // Recurring 10 seconds trigger loop if dismissed without registering
  useEffect(() => {
    if (isRegistered || showRegModal) return;
    const intervalTimer = setTimeout(() => {
      setShowRegModal(true);
    }, 10000); // 10000ms = 10s
    return () => clearTimeout(intervalTimer);
  }, [showRegModal, isRegistered]);

  const handleRegisterLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadContact.trim()) return;

    try {
      localStorage.setItem('abayatopia_customer_registered', 'true');
      localStorage.setItem('abayatopia_registered_name', leadName);
      localStorage.setItem('abayatopia_registered_contact', leadContact);
      
      const leadInquiry = {
        id: `lead-${Date.now()}`,
        name: leadName.trim(),
        email: leadContact.includes('@') ? leadContact.trim() : "phone-subscriber",
        message: `🌟 Registered VIP Customer. Preferred contact coordinates: ${leadContact.trim()}`,
        date: new Date().toISOString().split('T')[0]
      };
      saveInquiry(leadInquiry);
    } catch (err) {}

    setIsRegistered(true);
    setShowRegModal(false);
  };

  // --- Event Action Handlers ---
  const handleAddToCart = (product: Product, quantity: number, size: string, color: string) => {
    const itemId = `${product.id}-${size}-${color}`;
    const activeCartId = currentUser ? currentUser.uid : `guest_${deviceId}`;
    
    const exists = cart.find((item) => item.id === itemId);
    let nextCart: CartItem[] = [];
    if (exists) {
      nextCart = cart.map((item) =>
        item.id === itemId ? { ...item, quantity: item.quantity + quantity } : item
      );
    } else {
      nextCart = [...cart, { id: itemId, product, quantity, selectedSize: size, selectedColor: color }];
    }
    
    saveUserCart(activeCartId, nextCart).catch(err => {
      console.error("Failed to sync cart:", err);
    });
  };

  const handleAddToCartDirect = (product: Product) => {
    const length = product.sizes[0] || "56";
    const shade = product.colors[0] || "Black";
    handleAddToCart(product, 1, length, shade);
    setCartOpen(true);
  };

  const handleUpdateQty = (itemId: string, newQty: number) => {
    const activeCartId = currentUser ? currentUser.uid : `guest_${deviceId}`;
    if (newQty <= 0) {
      handleRemoveItem(itemId);
    } else {
      const nextCart = cart.map((item) => (item.id === itemId ? { ...item, quantity: newQty } : item));
      saveUserCart(activeCartId, nextCart).catch(err => {
        console.error("Failed to sync cart qty:", err);
      });
    }
  };

  const handleRemoveItem = (itemId: string) => {
    const activeCartId = currentUser ? currentUser.uid : `guest_${deviceId}`;
    const nextCart = cart.filter((item) => item.id !== itemId);
    saveUserCart(activeCartId, nextCart).catch(err => {
      console.error("Failed to sync cart removal:", err);
    });
  };

  const handleClearCart = () => {
    const activeCartId = currentUser ? currentUser.uid : `guest_${deviceId}`;
    saveUserCart(activeCartId, []).catch(err => {
      console.error("Failed to sync cart clear:", err);
    });
  };

  const handleToggleWishlist = (product: Product) => {
    const activeCartId = currentUser ? currentUser.uid : `guest_${deviceId}`;
    const exists = wishlist.find((item) => item.id === product.id);
    let nextWishlist: Product[] = [];
    if (exists) {
      nextWishlist = wishlist.filter((item) => item.id !== product.id);
    } else {
      nextWishlist = [...wishlist, product];
    }
    
    saveUserWishlist(activeCartId, nextWishlist).catch(err => {
      console.error("Failed to sync wishlist:", err);
    });
  };

  const handleAddReview = (newReviewData: Omit<Review, "id" | "date">) => {
    const formattedDate = new Date().toISOString().split('T')[0];
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      author: newReviewData.author,
      rating: newReviewData.rating,
      text: newReviewData.text,
      productName: newReviewData.productName,
      date: formattedDate
    };
    saveReview(newReview).then(() => {
      triggerToast("✨ Review submitted and synchronized in real-time!");
    }).catch(err => {
      console.error("Failed to submit review:", err);
    });
  };

  // --- Admin Real-time Firestore Sync Handlers ---
  const handleUpdateProducts = async (updated: Product[]) => {
    try {
      const currentMap = new Map(productsList.map(p => [p.id, p]));
      const updatedMap = new Map(updated.map(p => [p.id, p]));

      for (const prod of updated) {
        const existing = currentMap.get(prod.id);
        if (!existing || JSON.stringify(existing) !== JSON.stringify(prod)) {
          await saveProduct(prod);
        }
      }

      for (const prod of productsList) {
        if (!updatedMap.has(prod.id)) {
          await deleteProduct(prod.id);
        }
      }
    } catch (err) {
      console.error("Failed to sync products:", err);
      throw err;
    }
  };

  const handleUpdateCategories = async (updated: Category[]) => {
    try {
      const currentMap = new Map(categoriesList.map(c => [c.id, c]));
      const updatedMap = new Map(updated.map(c => [c.id, c]));

      for (const cat of updated) {
        const existing = currentMap.get(cat.id);
        if (!existing || JSON.stringify(existing) !== JSON.stringify(cat)) {
          await saveCategory(cat);
        }
      }

      for (const cat of categoriesList) {
        if (!updatedMap.has(cat.id)) {
          await deleteCategory(cat.id);
        }
      }
    } catch (err) {
      console.error("Failed to sync categories:", err);
      throw err;
    }
  };

  const handleUpdateReviews = async (updated: Review[]) => {
    try {
      const currentMap = new Map(reviews.map(r => [r.id, r]));
      const updatedMap = new Map(updated.map(r => [r.id, r]));

      for (const rev of updated) {
        const existing = currentMap.get(rev.id);
        if (!existing || JSON.stringify(existing) !== JSON.stringify(rev)) {
          await saveReview(rev);
        }
      }

      for (const rev of reviews) {
        if (!updatedMap.has(rev.id)) {
          await deleteReview(rev.id);
        }
      }
    } catch (err) {
      console.error("Failed to sync reviews:", err);
      throw err;
    }
  };

  const handleUpdatePosts = async (updated: BlogPost[]) => {
    try {
      const currentMap = new Map(postsList.map(b => [b.id, b]));
      const updatedMap = new Map(updated.map(b => [b.id, b]));

      for (const post of updated) {
        const existing = currentMap.get(post.id);
        if (!existing || JSON.stringify(existing) !== JSON.stringify(post)) {
          await saveBlogPost(post);
        }
      }

      for (const post of postsList) {
        if (!updatedMap.has(post.id)) {
          await deleteBlogPost(post.id);
        }
      }
    } catch (err) {
      console.error("Failed to sync posts:", err);
      throw err;
    }
  };

  const handleUpdateSlides = async (updated: HeroSlide[]) => {
    try {
      const currentMap = new Map(slidesList.map(s => [s.id, s]));
      const updatedMap = new Map(updated.map(s => [s.id, s]));

      for (const slide of updated) {
        const existing = currentMap.get(slide.id);
        if (!existing || JSON.stringify(existing) !== JSON.stringify(slide)) {
          await saveHeroSlide(slide);
        }
      }

      for (const slide of slidesList) {
        if (!updatedMap.has(slide.id)) {
          await deleteHeroSlide(slide.id);
        }
      }
    } catch (err) {
      console.error("Failed to sync slides:", err);
      throw err;
    }
  };

  const handleUpdateOrders = async (updated: any[]) => {
    setOrdersList(updated);
    try {
      const currentMap = new Map(ordersList.map(o => [o.id, o]));
      const updatedMap = new Map(updated.map(o => [o.id, o]));

      for (const order of updated) {
        const existing = currentMap.get(order.id);
        if (!existing || JSON.stringify(existing) !== JSON.stringify(order)) {
          await saveOrder(order);
        }
      }

      for (const order of ordersList) {
        if (!updatedMap.has(order.id)) {
          await deleteOrder(order.id);
        }
      }
    } catch (err) {
      console.error("Failed to sync orders:", err);
      throw err;
    }
  };

  const handleUpdateInquiries = async (updated: any[]) => {
    try {
      const currentMap = new Map(inquiriesList.map(i => [i.id, i]));
      const updatedMap = new Map(updated.map(i => [i.id, i]));

      for (const inq of updated) {
        const existing = currentMap.get(inq.id);
        if (!existing || JSON.stringify(existing) !== JSON.stringify(inq)) {
          await saveInquiry(inq);
        }
      }

      for (const inq of inquiriesList) {
        if (!updatedMap.has(inq.id)) {
          await deleteInquiry(inq.id);
        }
      }
    } catch (err) {
      console.error("Failed to sync inquiries:", err);
      throw err;
    }
  };

  const handleUpdateSocialLinks = async (newSocials: any) => {
    setSocialLinks(newSocials);
    try {
      await saveGeneralSettings({
        socialLinks: newSocials,
        telegramRecipient,
        cbeAccount,
        telebirrNumber,
        logoUrl,
        lowStockThreshold
      });
    } catch (err) {
      console.error("Failed to sync social links:", err);
      throw err;
    }
  };

  const handleUpdateTelegramRecipient = async (val: string) => {
    setTelegramRecipient(val);
    try {
      await saveGeneralSettings({
        socialLinks,
        telegramRecipient: val,
        cbeAccount,
        telebirrNumber,
        logoUrl,
        lowStockThreshold
      });
    } catch (err) {
      console.error("Failed to sync telegram recipient:", err);
      throw err;
    }
  };

  const handleUpdateCbeAccount = async (val: string) => {
    setCbeAccount(val);
    try {
      await saveGeneralSettings({
        socialLinks,
        telegramRecipient,
        cbeAccount: val,
        telebirrNumber,
        logoUrl,
        lowStockThreshold
      });
    } catch (err) {
      console.error("Failed to sync CBE account:", err);
      throw err;
    }
  };

  const handleUpdateTelebirrNumber = async (val: string) => {
    setTelebirrNumber(val);
    try {
      await saveGeneralSettings({
        socialLinks,
        telegramRecipient,
        cbeAccount,
        telebirrNumber: val,
        logoUrl,
        lowStockThreshold
      });
    } catch (err) {
      console.error("Failed to sync Telebirr number:", err);
      throw err;
    }
  };

  const handleUpdateLogoUrl = async (val: string) => {
    setLogoUrl(val);
    try {
      await saveGeneralSettings({
        socialLinks,
        telegramRecipient,
        cbeAccount,
        telebirrNumber,
        logoUrl: val,
        lowStockThreshold
      });
    } catch (err) {
      console.error("Failed to sync logo URL:", err);
      throw err;
    }
  };

  const handleUpdateInstagramPosts = async (posts: any[]) => {
    setInstagramPosts(posts);
    try {
      await saveInstagramSettings({
        posts,
        accessToken: instagramAccessToken,
        handle: instagramHandle
      });
    } catch (err) {
      console.error("Failed to sync Instagram posts:", err);
      throw err;
    }
  };

  const handleUpdateInstagramAccessToken = async (val: string) => {
    setInstagramAccessToken(val);
    try {
      await saveInstagramSettings({
        posts: instagramPosts,
        accessToken: val,
        handle: instagramHandle
      });
    } catch (err) {
      console.error("Failed to sync Instagram access token:", err);
      throw err;
    }
  };

  const handleUpdateInstagramHandle = async (val: string) => {
    setInstagramHandle(val);
    try {
      await saveInstagramSettings({
        posts: instagramPosts,
        accessToken: instagramAccessToken,
        handle: val
      });
    } catch (err) {
      console.error("Failed to sync Instagram handle:", err);
      throw err;
    }
  };

  // Scroll viewport down smoothly to requested visual anchors
  const navigateToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // CTA button triggers Scroll & Selection mapping
  const handleFeaturedCtaClick = (productId?: string) => {
    if (productId) {
      const matched = productsList.find((p) => p.id === productId);
      if (matched) {
        setQuickViewProduct(matched);
      }
    }
    navigateToSection("products-catalog");
  };

  // --- Filtering products pipeline ---
  const filteredProducts = productsList.filter((p) => {
    const categoryMatch = selectedCategory === 'all' || p.category === selectedCategory;
    const queryMatch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.features.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.zoomMaterial && p.zoomMaterial.toLowerCase().includes(searchQuery.toLowerCase()));

    return categoryMatch && queryMatch;
  });

  // --- Sorting products pipeline ---
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') {
      return a.price - b.price;
    }
    if (sortBy === 'price-high') {
      return b.price - a.price;
    }
    if (sortBy === 'rating') {
      return b.rating - a.rating;
    }
    // 'featured' maintains default design index
    return 0;
  });

  const cartTotalQty = cart.reduce((acc, item) => acc + item.quantity, 0);
  const t = TRANSLATIONS[lang];

  const isDataLoading = !Object.values(loadedCollections).every((val) => val);

  if (isDataLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 font-sans text-stone-900 select-none" id="global-loading-screen">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center p-8 max-w-md w-full flex flex-col items-center"
        >
          {/* Logo Title */}
          <h1 className="text-2xl md:text-3xl font-black tracking-[0.25em] text-stone-900 uppercase mb-1">
            HAWLET COLLECTION
          </h1>
          <span className="text-[10px] text-[#ff4970] font-black uppercase tracking-[0.3em] block mb-8">
            MODEST LUXE
          </span>
          
          {/* Elegant Circular Spinner */}
          <div className="relative w-12 h-12 mb-8">
            <div className="absolute inset-0 rounded-full border-2 border-stone-200" />
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-[#ff4970] border-t-transparent"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            />
          </div>

          {/* Subtitle status info */}
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em] animate-pulse">
            Loading luxury collection...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-stone-900 overflow-x-hidden selection:bg-amber-150 selection:text-stone-900" id="application-container">
      {/* 1. Announcement notification header banner */}
      <AnnouncementBar />

      {/* 2. Brand navigation header options */}
      <Navbar
        cartCount={cartTotalQty}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onSearchChange={setSearchQuery}
        searchValue={searchQuery}
        onCategorySelect={setSelectedCategory}
        selectedCategory={selectedCategory}
        onNavigateToSection={navigateToSection}
        onOpenAdmin={() => setAdminOpen(true)}
        lang={lang}
        onLanguageChange={handleLanguageChange}
        socialLinks={socialLinks}
        logoUrl={logoUrl}
        onOpenAuth={() => setAuthModalOpen(true)}
        currentUser={currentUser}
        productsList={productsList}
      />

      {/* 3. Hero slide Carousel */}
      <HeroCarousel onShopClick={handleFeaturedCtaClick} slides={slidesList} />

      {/* 4. Horizontal quality promises / values propositions banner */}
      <ValueProps />

      {/* 5. Fine categories grid section */}
      <CategoriesGrid
        categories={categoriesList}
        onCategorySelect={setSelectedCategory}
        onNavigateToSection={navigateToSection}
      />

      {/* 6. Dynamic high-drape inventory Catalog */}
      <section className="py-16 px-4 md:px-8 bg-sand-50 border-t border-[#ffb3c1]/20" id="products-catalog">
        <div className="max-w-7xl mx-auto">
          
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-stone-200 pb-5 mb-8 text-left select-none">
            <div>
              <span className="text-[10px] text-[#ff4970] font-black uppercase tracking-[0.25em] block mb-1">
                {t.handpicked}
              </span>
              <h2 className="text-2xl md:text-3.5xl font-editorial italic font-light tracking-wide text-stone-900 uppercase">
                {selectedCategory === 'all' ? t.newArrivals : selectedCategory.toUpperCase().replace('-', ' ')}
              </h2>
              <p className="text-stone-400 text-[10px] md:text-xs mt-1 uppercase font-bold tracking-wider">
                {t.displaying} {sortedProducts.length} {t.piecesStyled}
              </p>
            </div>

            {/* Controls Filters deck */}
            <div className="flex items-center space-x-4 mt-6 md:mt-0 font-sans text-xs font-bold text-stone-700">
              <div className="flex items-center space-x-2">
                <SlidersHorizontal size={14} className="text-stone-400" />
                <span className="uppercase tracking-wider text-[10px] text-stone-400">{t.sortBy}:</span>
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-stone-200 hover:border-stone-300 rounded-sm bg-stone-50/50 hover:bg-white px-3 py-1.5 focus:outline-none transition-all"
                id="catalog-sort-select"
              >
                <option value="featured">{t.featured}</option>
                <option value="price-low">{t.priceLow}</option>
                <option value="price-high">{t.priceHigh}</option>
                <option value="rating">{t.rating}</option>
              </select>
            </div>
          </div>

          {/* Empty state when no search query results */}
          {sortedProducts.length === 0 ? (
            <div className="py-16 text-center select-none bg-stone-50 border border-stone-200/50 rounded-sm" id="catalog-empty-view">
              <AlertCircle size={36} className="text-stone-400 mx-auto mb-3 stroke-1" />
              <h4 className="text-sm font-black uppercase tracking-wider text-stone-850 mb-1">
                {t.noProducts}
              </h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed mb-4">
                {t.tryReset}
              </p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                className="border border-stone-900 hover:bg-stone-900 hover:text-white text-stone-950 px-6 py-2.5 text-[11px] font-bold uppercase tracking-widest rounded-sm transition-all focus:outline-none"
                id="reset-catalog-btn"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            /* Layout Grid Loop of Products */
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8" id="catalog-grid-loop">
              {sortedProducts.map((product, idx) => (
                <ProductCard
                  key={`${product.id}-${idx}`}
                  product={product}
                  onQuickView={setQuickViewProduct}
                  onAddToCartDirect={handleAddToCartDirect}
                  onToggleWishlist={handleToggleWishlist}
                  isWishlisted={wishlist.some((item) => item.id === product.id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Classic narrative/about section */}
      <AboutSection />

      {/* 8. Customers reviews Slider / builder */}
      <ReviewsSection
        reviews={reviews}
        products={productsList}
        onAddReview={handleAddReview}
      />

      {/* 9. Editorial guides and blogs column */}
      <BlogSection posts={postsList} />

      {/* 9.5 Brand's Shoppable Instagram Feed */}
      <InstagramFeed
        products={productsList}
        onQuickView={setQuickViewProduct}
        language={lang}
        instagramPosts={instagramPosts}
        instagramAccessToken={instagramAccessToken}
        instagramHandle={instagramHandle}
        instagramUrl={socialLinks.instagram}
      />

      {/* 10. bottom Email news register card */}
      <Newsletter />
      <SubscribePopup />

      {/* 11. Complete coordinates footer */}
      <Footer
        onMessageSent={(newInquiry) => {
          saveInquiry(newInquiry).catch(err => {
            console.error("Failed to sync contact inquiry:", err);
          });
        }}
        socialLinks={socialLinks}
        cbeAccount={cbeAccount}
        telebirrNumber={telebirrNumber}
        telegramRecipient={telegramRecipient}
      />

      {/* Floating Scroll Controls */}
      <AnimatePresence>
        {showScrollButtons && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-40 flex flex-col items-center bg-white border border-[#F1DDE4] p-1.5 rounded-full shadow-elegant space-y-1.5"
            id="floating-scroll-controls"
          >
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="p-3 bg-stone-50 hover:bg-[#7A1234] text-stone-600 hover:text-white rounded-full transition-colors cursor-pointer flex items-center justify-center shadow-2xs hover:shadow-md"
              title="Scroll Up"
              id="scroll-to-top-btn"
            >
              <ChevronUp size={16} />
            </button>
            <div className="w-6 h-[1px] bg-[#F1DDE4]" />
            <button
              onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })}
              className="p-3 bg-stone-50 hover:bg-[#7A1234] text-stone-600 hover:text-white rounded-full transition-colors cursor-pointer flex items-center justify-center shadow-2xs hover:shadow-md"
              title="Scroll Down"
              id="scroll-to-bottom-btn"
            >
              <ChevronDown size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- FLOATING OVERLAY DIALOGS --- */}

      {/* A. Slider Cart sidebar Drawer drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* B. Multi-step checkout system */}
      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cartItems={cart}
        onClearCart={handleClearCart}
        telegramRecipient={telegramRecipient}
        onUpdateTelegramRecipient={handleUpdateTelegramRecipient}
        cbeAccount={cbeAccount}
        telebirrNumber={telebirrNumber}
        orders={ordersList}
        onOrderCreated={async (newOrder) => {
          await saveOrder(newOrder);
          // Auto register customer in Customers list
          if (newOrder.fullName && newOrder.fullName.toLowerCase() !== "walk-in customer") {
            try {
              await saveSubscriber(newOrder.email, newOrder.phone, newOrder.fullName, 'Online Web Checkout');
            } catch (err) {
              console.error("Failed to auto-register customer on web checkout:", err);
            }
          }
          setOrdersList(prev => [newOrder, ...prev]);
          try {
            const stored = localStorage.getItem('abayatopia_client_orders');
            const list = stored ? JSON.parse(stored) : [];
            list.push({ id: newOrder.id, status: newOrder.status });
            localStorage.setItem('abayatopia_client_orders', JSON.stringify(list));
          } catch (e) {}
        }}
      />

      {/* Admin Panel Modal */}
      <AdminPanelModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        products={productsList}
        onUpdateProducts={handleUpdateProducts}
        reviews={reviews}
        onUpdateReviews={handleUpdateReviews}
        posts={postsList}
        onUpdatePosts={handleUpdatePosts}
        orders={ordersList}
        onUpdateOrders={handleUpdateOrders}
        inquiries={inquiriesList}
        onUpdateInquiries={handleUpdateInquiries}
        socialLinks={socialLinks}
        onUpdateSocialLinks={handleUpdateSocialLinks}
        telegramRecipient={telegramRecipient}
        onUpdateTelegramRecipient={handleUpdateTelegramRecipient}
        cbeAccount={cbeAccount}
        onUpdateCbeAccount={handleUpdateCbeAccount}
        telebirrNumber={telebirrNumber}
        onUpdateTelebirrNumber={handleUpdateTelebirrNumber}
        slides={slidesList}
        onUpdateSlides={handleUpdateSlides}
        categories={categoriesList}
        onUpdateCategories={handleUpdateCategories}
        instagramPosts={instagramPosts}
        onUpdateInstagramPosts={handleUpdateInstagramPosts}
        instagramAccessToken={instagramAccessToken}
        onUpdateInstagramAccessToken={handleUpdateInstagramAccessToken}
        instagramHandle={instagramHandle}
        onUpdateInstagramHandle={handleUpdateInstagramHandle}
        logoUrl={logoUrl}
        onUpdateLogoUrl={handleUpdateLogoUrl}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUser={currentUser}
        onOpenAdmin={() => {
          setAuthModalOpen(false);
          setAdminOpen(true);
        }}
        triggerToast={triggerToast}
      />

      {/* Custom Global Toast Alert */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-100 bg-stone-900 text-white px-5 py-3 rounded-sm shadow-xl flex items-center space-x-3 border border-stone-800 text-xs font-semibold max-w-sm"
          >
            <Sparkles size={16} className="text-amber-400 shrink-0 animate-pulse" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* C. Dynamic detailed zoom Dialog popup */}
      <ProductQuickView
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* D. Elegant Wishlst Manager Side Dialog sheet */}
      <AnimatePresence>
        {wishlistOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden font-sans">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWishlistOpen(false)}
              className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
              id="wishlist-backdrop"
            />

            <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 280 }}
                className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full border-l border-stone-200"
                id="wishlist-side-panel"
              >
                {/* Header */}
                <div className="px-6 py-5 border-b border-stone-100 flex justify-between items-center bg-stone-50 select-none">
                  <div className="flex items-center space-x-2">
                    <Heart size={18} fill="currentColor" className="text-red-500" />
                    <h2 className="text-sm font-black tracking-widest text-stone-900 uppercase">
                      My Wishlist List ({wishlist.length})
                    </h2>
                  </div>
                  <button
                    onClick={() => setWishlistOpen(false)}
                    className="p-1 px-1.5 rounded-full hover:bg-stone-200 hover:text-stone-950 text-stone-500 transition-colors focus:outline-none"
                    aria-label="Close wishlist dialog"
                    id="wishlist-drawer-closer"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Body loop list scroll */}
                <div className="flex-1 overflow-y-auto py-5 px-6">
                  {wishlist.length === 0 ? (
                    <div className="h-full flex flex-col justify-center items-center text-center py-10 select-none">
                      <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center border border-stone-200/50 mb-4 text-stone-400">
                        <Heart size={24} className="stroke-1" />
                      </div>
                      <h3 className="text-stone-800 font-extrabold text-sm tracking-wider uppercase mb-1">
                        Your Wishlist is Empty
                      </h3>
                      <p className="text-stone-500 text-xs max-w-xs leading-relaxed">
                        Tap any heart icon displayed next to our abayas to bookmark your desired pieces here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {wishlist.map((item, idx) => (
                        <div
                          key={`${item.id}-${idx}`}
                          className="flex py-3.5 border-b border-stone-100 justify-between items-center text-left"
                          id={`wish-item-${item.id}`}
                        >
                          <div className="flex items-center">
                            {/* photo */}
                            <div className="h-16 w-12 shrink-0 border border-stone-100 bg-stone-50 rounded-xs overflow-hidden">
                              <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                            <div className="ml-3 font-sans">
                              <h4 className="text-xs font-bold text-stone-900 line-clamp-1 pr-1">{item.name}</h4>
                              <span className="block text-[10px] text-stone-400 font-extrabold uppercase mt-0.5">Br {item.price.toLocaleString('en-US')}</span>
                            </div>
                          </div>

                          <div className="flex space-x-2 shrink-0 ml-2">
                            <button
                              onClick={() => {
                                handleAddToCartDirect(item);
                                setWishlistOpen(false);
                              }}
                              className="bg-stone-950 hover:bg-stone-850 text-white text-[9px] font-bold tracking-widest uppercase px-3.5 py-2.5 rounded-xs shadow-sm transition-all focus:outline-none"
                              id={`wish-buy-btn-${item.id}`}
                            >
                              BUY NOW
                            </button>
                            <button
                              onClick={() => handleToggleWishlist(item)}
                              className="p-2 border border-stone-200 text-stone-400 hover:text-red-500 hover:border-red-100 rounded-sm hover:bg-red-50/50 transition-colors focus:outline-none"
                              title="Delete design"
                              aria-label={`Remove ${item.name} from wishlist`}
                              id={`wish-remove-btn-${item.id}`}
                            >
                              <X size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-6 bg-stone-50 border-t border-stone-100">
                  <button
                    onClick={() => {
                      setWishlistOpen(false);
                      navigateToSection("products-catalog");
                    }}
                    className="w-full text-xs font-black tracking-widest uppercase py-3 border border-stone-950 text-stone-950 hover:bg-stone-950 hover:text-white transition-all duration-150 rounded-sm focus:outline-none"
                    id="wishlist-continue-btn"
                  >
                    View Boutique Catalog
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {/* Recurring Lead subscription modal popup */}
        {showRegModal && !isRegistered && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 font-sans select-none" id="lead-subscription-popup">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-stone-950/70 backdrop-blur-xs" 
              onClick={() => setShowRegModal(false)} 
            />
            
            <motion.div 
              initial={{ scale: 0.93, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.93, y: 15, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative w-full max-w-md bg-stone-900 border border-stone-800 text-white rounded-xs overflow-hidden shadow-2xl p-6 sm:p-8 text-center"
            >
              {/* Dismiss close button */}
              <button 
                onClick={() => setShowRegModal(false)}
                className="absolute right-4.5 top-4.5 text-stone-400 hover:text-white p-1 hover:bg-stone-800 rounded-full transition-all focus:outline-none cursor-pointer"
                title={t.remindLater}
                id="close-lead-popup"
              >
                <X size={16} />
              </button>

              <div className="mb-6 mt-1 flex flex-col items-center">
                <div className="w-11 h-11 bg-amber-500/10 text-amber-500 rounded-full border border-amber-500/20 flex items-center justify-center mb-3">
                  <Sparkles size={18} className="animate-pulse" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-amber-100">
                  {t.signUpTitle}
                </h3>
                <p className="text-[10px] text-stone-400 font-semibold tracking-wider uppercase mt-2 leading-relaxed max-w-xs">
                  {t.signUpSub}
                </p>
              </div>

              <form onSubmit={handleRegisterLead} className="space-y-4 text-left">
                <div>
                  <label className="block text-[9px] text-stone-400 font-black uppercase tracking-widest mb-1.5">
                    {t.fullName} *
                  </label>
                  <input 
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="e.g. Fatima Mohammed"
                    className="w-full bg-stone-950 border border-stone-850 hover:border-stone-700 focus:border-amber-500 focus:outline-none rounded-xs p-3 text-xs text-white placeholder:text-stone-700 font-semibold transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[9px] text-stone-400 font-black uppercase tracking-widest mb-1.5">
                    {t.emailOrPhone} *
                  </label>
                  <input 
                    type="text"
                    required
                    value={leadContact}
                    onChange={(e) => setLeadContact(e.target.value)}
                    placeholder="e.g. +251 911 234 567"
                    className="w-full bg-stone-950 border border-stone-850 hover:border-stone-700 focus:border-amber-500 focus:outline-none rounded-xs p-3 text-xs text-white placeholder:text-stone-700 font-semibold transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-amber-500 text-stone-950 hover:bg-amber-400 font-black tracking-widest text-[10px] uppercase py-3 rounded-sm transition-all shadow-md focus:outline-none cursor-pointer mt-2"
                >
                  {t.registerBtn}
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-stone-800/60 flex items-center justify-between text-[9px] text-stone-500 font-bold uppercase tracking-wider">
                <span>⚡ PRIVACY GUARANTEED</span>
                <span className="text-amber-500 cursor-pointer hover:underline" onClick={() => setShowRegModal(false)}>
                  {t.remindLater}
                </span>
              </div>
            </motion.div>
          </div>
        )}
        {/* Real-time Connection Status Indicator */}
        <div className="fixed bottom-4 left-4 z-40 font-sans pointer-events-none select-none">
          <div className="bg-stone-900/95 backdrop-blur-md border border-stone-800 text-stone-200 text-[9px] font-black tracking-widest uppercase px-3 py-2 rounded-xs shadow-2xl flex items-center space-x-2 pointer-events-auto">
            {connectionStatus === 'connected' && (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="text-stone-300">● Real-time Synced</span>
              </>
            )}
            {connectionStatus === 'connecting' && (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                <span className="text-amber-200 animate-pulse">Syncing Cloud...</span>
              </>
            )}
            {connectionStatus === 'offline' && (
              <>
                <span className="w-2 h-2 rounded-full bg-stone-500 shrink-0" />
                <span className="text-stone-400">Offline (Cached)</span>
              </>
            )}
            {connectionStatus === 'error' && (
              <>
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                <span className="text-rose-400">Sync Delayed</span>
              </>
            )}
          </div>
        </div>
      </AnimatePresence>
    </div>
  );
}
