import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  query, 
  limit, 
  writeBatch,
  onSnapshot,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  addDoc
} from "firebase/firestore";
import { db, auth } from "./firebaseConfig";
import { Product, Category, Review, BlogPost, HeroSlide, CartItem } from "./types";
import { PRODUCTS, INITIAL_REVIEWS, RECENT_POSTS, CATEGORIES } from "./data";

// --------------------------------------------------
// ERROR HANDLING (FIRESTORE SKILL ALIGNMENT)
// --------------------------------------------------
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --------------------------------------------------
// TEST CONNECTION (FIRESTORE SKILL ALIGNMENT)
// --------------------------------------------------
export async function testConnection(): Promise<boolean> {
  try {
    const testDocRef = doc(db, 'settings', 'connection_test');
    await setDoc(testDocRef, { testedAt: new Date().toISOString() }, { merge: true });
    return true;
  } catch (error) {
    console.warn("Firebase test connection skipped or failed:", error);
    return false;
  }
}

// --------------------------------------------------
// AUTO-SEEDING ENGINE
// --------------------------------------------------
export async function seedFirestoreIfEmpty(): Promise<void> {
  // 1. Categories
  try {
    const categoriesRef = collection(db, "categories");
    const catSnap = await getDocs(query(categoriesRef, limit(1)));
    if (catSnap.empty) {
      console.log("Seeding categories...");
      const batch = writeBatch(db);
      CATEGORIES.forEach((cat) => {
        const docRef = doc(db, "categories", cat.id);
        batch.set(docRef, cat);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding categories (likely missing permission or offline):", err);
  }

  // 2. Products
  try {
    const productsRef = collection(db, "products");
    const prodSnap = await getDocs(query(productsRef, limit(1)));
    if (prodSnap.empty) {
      console.log("Seeding products...");
      const batch = writeBatch(db);
      PRODUCTS.forEach((prod) => {
        const docRef = doc(db, "products", prod.id);
        batch.set(docRef, {
          ...prod,
          quantity: prod.quantity !== undefined ? prod.quantity : 10
        });
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding products (likely missing permission or offline):", err);
  }

  // 3. Reviews
  try {
    const reviewsRef = collection(db, "reviews");
    const revSnap = await getDocs(query(reviewsRef, limit(1)));
    if (revSnap.empty) {
      console.log("Seeding reviews...");
      const batch = writeBatch(db);
      INITIAL_REVIEWS.forEach((rev) => {
        const docRef = doc(db, "reviews", rev.id);
        batch.set(docRef, rev);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding reviews (likely missing permission or offline):", err);
  }

  // 4. Blog Posts
  try {
    const blogsRef = collection(db, "blogs");
    const blogSnap = await getDocs(query(blogsRef, limit(1)));
    if (blogSnap.empty) {
      console.log("Seeding blog posts...");
      const batch = writeBatch(db);
      RECENT_POSTS.forEach((post) => {
        const docRef = doc(db, "blogs", post.id);
        batch.set(docRef, post);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding blog posts (likely missing permission or offline):", err);
  }

  // 5. Slides
  try {
    const slidesRef = collection(db, "slides");
    const slideSnap = await getDocs(query(slidesRef, limit(1)));
    if (slideSnap.empty) {
      console.log("Seeding hero slides...");
      const batch = writeBatch(db);
      const defaultSlides = [
        {
          id: "slide-1",
          category: "EXCLUSIVE SEASON EVENT",
          subtitle: "15 Until 30 June 2026",
          title: "Mid Year Sale",
          ctaText: "EXPLORE SALE",
          imageUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1920&q=85",
          note: "Enjoy 15% OFF all regular-priced abayas. Excludes linen material.",
          waxSeal: true
        },
        {
          id: "slide-2",
          category: "NEW LAUNCH MATTERS",
          subtitle: "One Pair, Years of Wear",
          title: "The Earthbound Essence",
          ctaText: "EXPLORE COLLECTION",
          subCtaText: "THE LOOKBOOK",
          imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1920&q=85",
          note: "Tailored sustainably using our bespoke premium flax linen blends styled with love."
        },
        {
          id: "slide-3",
          category: "MAJESTIC DRAPE EXPERT",
          subtitle: "Watercolour Fluid Silk & Airy Weaves",
          title: "Ocean Breeze",
          ctaText: "VIEW WATERCOLOUR",
          imageUrl: "https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&w=1920&q=85",
          note: "A spectacular celebration of flowing drapes, pastel watercolors, and majestic silhouettes."
        }
      ];
      defaultSlides.forEach((slide) => {
        const docRef = doc(db, "slides", slide.id);
        batch.set(docRef, slide);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding slides (likely missing permission or offline):", err);
  }

  // 6. Orders
  try {
    const ordersRef = collection(db, "orders");
    const orderSnap = await getDocs(query(ordersRef, limit(1)));
    if (orderSnap.empty) {
      console.log("Seeding default orders...");
      const batch = writeBatch(db);
      const defaultOrders = [
        {
          id: "AT-2026-891043",
          fullName: "Fatima Mohammed",
          email: "fatima.m@gmail.com",
          phone: "+251 911 324 551",
          address: "Bole Subcity, Kebele 12, Block 41",
          city: "Addis Ababa",
          paymentMethod: "telebirr",
          totalAmount: 7617,
          items: [{ name: "Amaani Embroidered Black Open Abaya", price: 7617, quantity: 1 }],
          date: "2026-06-08",
          status: "Delivered"
        },
        {
          id: "AT-2026-118402",
          fullName: "Mahlet Tesfaye",
          email: "mahlet.tesfaye@yahoo.com",
          phone: "+251 922 411 902",
          address: "Megenagna, Ring Road Area",
          city: "Addis Ababa",
          paymentMethod: "cbe",
          totalAmount: 17800,
          items: [{ name: "Dilshah Embellished Mauve Open Abaya", price: 8900, quantity: 2 }],
          date: "2026-06-09",
          status: "Pending"
        }
      ];
      defaultOrders.forEach((order) => {
        const docRef = doc(db, "orders", order.id);
        batch.set(docRef, order);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding orders: current user does not have permission to access orders collection.");
  }

  // 7. Inquiries
  try {
    const inquiriesRef = collection(db, "inquiries");
    const inqSnap = await getDocs(query(inquiriesRef, limit(1)));
    if (inqSnap.empty) {
      console.log("Seeding default inquiries...");
      const batch = writeBatch(db);
      const defaultInquiries = [
        {
          id: "msg-1",
          name: "Selamawit Kebede",
          email: "selam.kebede@mail.com",
          message: "በጣም የሚያምሩ አልባሳት ናቸው! ርዝመት 54 ለሆነ ቁመት መቼ ነው የሚገኘው?",
          date: "2026-06-07"
        },
        {
          id: "msg-2",
          name: "Rubina Akhtar",
          email: "rubina.ak@gmail.com",
          message: "Can we order the Watercolour Butterfly Abaya with customized silver embroidery details on the chest?",
          date: "2026-06-09"
        }
      ];
      defaultInquiries.forEach((inq) => {
        const docRef = doc(db, "inquiries", inq.id);
        batch.set(docRef, inq);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding inquiries: current user does not have permission to access inquiries collection.");
  }

  // 8. General Settings
  try {
    const genSettingsRef = doc(db, "settings", "general");
    const genSnap = await getDoc(genSettingsRef);
    const defaultCloudinary = {
      cloudName: "wsmfiodu",
      uploadPreset: "ml_default",
      apiKey: "519148224756778",
      apiSecret: "aDFsCMbERz-MevSguHZUKnJ4QzQ"
    };

    if (!genSnap.exists()) {
      console.log("Seeding general settings...");
      await setDoc(genSettingsRef, {
        socialLinks: {
          instagram: "https://www.instagram.com/reel/DS68o7DDUOG/?igsh=MTAwZWplZ2NubWN2YQ==",
          facebook: "https://www.facebook.com/share/r/1H81qaGfBg/",
          tiktok: "https://vm.tiktok.com/ZSCewesYF/",
          imo: ""
        },
        telegramRecipient: "meymunamohammed",
        cbeAccount: "1000551234567",
        telebirrNumber: "0912345678",
        logoUrl: "/src/assets/images/hawlet_new_logo_1782190913429.jpg",
        lowStockThreshold: 5,
        cloudinaryConfig: defaultCloudinary
      });
    } else {
      const data = genSnap.data();
      if (!data.cloudinaryConfig) {
        console.log("Adding default Cloudinary settings to existing general settings...");
        await setDoc(genSettingsRef, { cloudinaryConfig: defaultCloudinary }, { merge: true });
      }
    }
  } catch (err) {
    console.warn("Skipped seeding general settings (likely missing permission or offline):", err);
  }

  // 9. Instagram Feed Settings
  try {
    const instaSettingsRef = doc(db, "settings", "instagram");
    const instaSnap = await getDoc(instaSettingsRef);
    if (!instaSnap.exists()) {
      console.log("Seeding instagram feed settings...");
      const defaultInstaPosts = [
        {
          id: "insta-1",
          imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=85",
          caption: "Our signature Amaani open abaya features custom floral calligraphy embroidery on the sleeve drape. Beautifully tailored using our premium medium-weight Zoom crepe, ideal for celebratory wearing. ✨ #modestfashion",
          likes: 184,
          comments: 24,
          timestamp: new Date().toISOString(),
          permalink: "https://www.instagram.com/p/C70_3R_is42/?igsh=MTAwZWplZ2NubWN2YQ==",
          taggedProductIds: ["amaani-embroidered"]
        },
        {
          id: "insta-2",
          imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
          caption: "Breathtaking hand-stitched crystal droplets across the shoulders of our Dilshah Embellished Mauve creation. Adding high-contrast sparkle and maximum drape weight. 🌿 #abaya #abayastyle",
          likes: 142,
          comments: 11,
          timestamp: new Date().toISOString(),
          permalink: "https://www.instagram.com/p/C76y3gRIs53/?igsh=MTAwZWplZ2NubWN2YQ==",
          taggedProductIds: ["dilshah-embellished"]
        },
        {
          id: "insta-3",
          imageUrl: "https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&w=800&q=85",
          caption: "Elegance defined. Our Sahara Embellished Closed Butterfly Abaya styled for a majestic silhouette and effortless modest grace. Now restocked in all sizes. 🐪✨ #abayacouture #sahara",
          likes: 219,
          comments: 31,
          timestamp: new Date().toISOString(),
          permalink: "https://www.instagram.com/p/C8Ar9r3Is64/?igsh=MTAwZWplZ2NubWN2YQ==",
          taggedProductIds: ["sahara-embellished-closed"]
        },
        {
          id: "insta-4",
          imageUrl: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=85",
          caption: "Summer-breeze wearing. Our Denim Blue Soft Linen Mix Embroidered Butterfly offers comfortable fabric flow with structured sleeve crowns. Perfect for warm conditions! 🌾 #modestwear",
          likes: 165,
          comments: 17,
          timestamp: new Date().toISOString(),
          permalink: "https://www.instagram.com/p/C8G_3R_is75/?igsh=MTAwZWplZ2NubWN2YQ==",
          taggedProductIds: ["denim-blue-linen"]
        }
      ];
      await setDoc(instaSettingsRef, {
        posts: defaultInstaPosts,
        accessToken: "",
        handle: "hawletcollection"
      });
    }
  } catch (err) {
    console.warn("Skipped seeding instagram settings (likely missing permission or offline):", err);
  }

  // 10. Store Config (Store settings)
  try {
    const storeConfigRef = doc(db, "settings", "store_config");
    const storeSnap = await getDoc(storeConfigRef);
    if (!storeSnap.exists()) {
      console.log("Seeding store configuration...");
      await setDoc(storeConfigRef, {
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
    }
  } catch (err) {
    console.warn("Skipped seeding store configuration (likely missing permission or offline):", err);
  }

  // 11. Coupons
  try {
    const couponsRef = collection(db, "coupons");
    const cpSnap = await getDocs(query(couponsRef, limit(1)));
    if (cpSnap.empty) {
      console.log("Seeding discount coupons...");
      const batch = writeBatch(db);
      const defaultCoupons = [
        { id: '1', code: 'LUXURY10', type: 'percentage', value: 10, expiryDate: '2026-12-31', usageLimit: 100, usedCount: 42, status: 'active' },
        { id: '2', code: 'CBEBIRR200', type: 'fixed', value: 200, expiryDate: '2026-09-30', usageLimit: 50, usedCount: 15, status: 'active' },
        { id: '3', code: 'FREESHIPHAW', type: 'free_shipping', value: 0, expiryDate: '2026-08-15', usageLimit: 200, usedCount: 78, status: 'active' },
        { id: '4', code: 'EIDSPECIAL', type: 'percentage', value: 25, expiryDate: '2026-05-15', usageLimit: 500, usedCount: 500, status: 'expired' }
      ];
      defaultCoupons.forEach((cp) => {
        const docRef = doc(db, "coupons", cp.id);
        batch.set(docRef, cp);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding coupons (likely missing permission or offline):", err);
  }

  // 12. Stock Movements
  try {
    const stockMoveRef = collection(db, "stock_movements");
    const stockMoveSnap = await getDocs(query(stockMoveRef, limit(1)));
    if (stockMoveSnap.empty) {
      console.log("Seeding inventory stock movements...");
      const batch = writeBatch(db);
      const defaultMovements = [
        { id: 'mov-1', productId: 'abaya-1', productName: 'Luxury Velvet Abaya', type: 'in', quantity: 50, warehouseId: 'wh-01', timestamp: '2026-06-15 10:24 AM', reason: 'Initial bulk shipment reception' },
        { id: 'mov-2', productId: 'hijab-1', productName: 'Chiffon Silk Hijab', type: 'out', quantity: 3, warehouseId: 'wh-01', timestamp: '2026-06-28 02:15 PM', reason: 'Sales Order #HAW-8931 fulfillment' },
        { id: 'mov-3', productId: 'dirac-1', productName: 'Exclusive Dirac Gold Edition', type: 'adjustment', quantity: -2, warehouseId: 'wh-02', timestamp: '2026-06-30 11:00 AM', reason: 'Boutique sample display allocation' }
      ];
      defaultMovements.forEach((mov) => {
        const docRef = doc(db, "stock_movements", mov.id);
        batch.set(docRef, mov);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding stock movements: current user does not have permission to access stock movements collection.");
  }

  // 13. Admin Logs
  try {
    const adminLogsRef = collection(db, "admin_logs");
    const logsSnap = await getDocs(query(adminLogsRef, limit(1)));
    if (logsSnap.empty) {
      console.log("Seeding system activity logs...");
      const batch = writeBatch(db);
      const defaultLogs = [
        { id: 'log-1', timestamp: '2026-07-01 10:45 AM', user: 'meymunamohammed853@gmail.com', role: 'Admin', action: 'System logged in successfully', category: 'Security' },
        { id: 'log-2', timestamp: '2026-07-01 11:15 AM', user: 'meymunamohammed853@gmail.com', role: 'Admin', action: 'Duplicated Luxury Chiffon Abaya product SKU', category: 'Catalog' },
        { id: 'log-3', timestamp: '2026-07-01 11:30 AM', user: 'meymunamohammed853@gmail.com', role: 'Admin', action: 'Approved and published customer reviews', category: 'Reviews' }
      ];
      defaultLogs.forEach((log) => {
        const docRef = doc(db, "admin_logs", log.id);
        batch.set(docRef, log);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding admin logs: current user does not have permission to access admin logs collection.");
  }

  // 14. Subscribers
  try {
    const subscribersRef = collection(db, "subscribers");
    const subSnap = await getDocs(query(subscribersRef, limit(1)));
    if (subSnap.empty) {
      console.log("Seeding subscribers list...");
      const batch = writeBatch(db);
      const defaultSubscribers = [
        { email: "meymunamohammed853@gmail.com", subscribedAt: new Date().toISOString() },
        { email: "vip.buyer@yahoo.com", subscribedAt: new Date().toISOString() }
      ];
      defaultSubscribers.forEach((sub) => {
        const docRef = doc(db, "subscribers", sub.email.replace(/[.@]/g, '_'));
        batch.set(docRef, sub);
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Skipped seeding subscribers: current user does not have permission to access subscribers collection.");
  }

  console.log("Firestore auto-seeding checks finished successfully.");
}

// --------------------------------------------------
// REAL-TIME SYNCHRONIZATION HELPERS
// --------------------------------------------------
export function subscribeToCollection<T>(
  collectionName: string,
  callback: (data: T[]) => void,
  onError?: (error: any) => void
) {
  const colRef = collection(db, collectionName);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as T));
      callback(items);
    },
    (error) => {
      console.error(`Subscription failed for collection ${collectionName}:`, error);
      if (onError) onError(error);
    }
  );
}

export function subscribeToDocument<T>(
  collectionName: string,
  docId: string,
  callback: (data: T | null) => void,
  onError?: (error: any) => void
) {
  const docRef = doc(db, collectionName, docId);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as T);
      } else {
        callback(null);
      }
    },
    (error) => {
      console.error(`Subscription failed for document ${collectionName}/${docId}:`, error);
      if (onError) onError(error);
    }
  );
}

export function subscribeToCart(
  userIdOrDeviceId: string,
  callback: (items: CartItem[]) => void,
  onError?: (error: any) => void
) {
  const docRef = doc(db, "carts", userIdOrDeviceId);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data().items || []);
      } else {
        callback([]);
      }
    },
    (error) => {
      console.error(`Subscription failed for cart of user ${userIdOrDeviceId}:`, error);
      if (onError) onError(error);
    }
  );
}

export function subscribeToWishlist(
  userIdOrDeviceId: string,
  callback: (items: Product[]) => void,
  onError?: (error: any) => void
) {
  const docRef = doc(db, "wishlists", userIdOrDeviceId);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data().items || []);
      } else {
        callback([]);
      }
    },
    (error) => {
      console.error(`Subscription failed for wishlist of user ${userIdOrDeviceId}:`, error);
      if (onError) onError(error);
    }
  );
}

function removeUndefined<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(removeUndefined) as unknown as T;
  }
  const result: any = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const val = (obj as any)[key];
      if (val !== undefined) {
        result[key] = removeUndefined(val);
      }
    }
  }
  return result;
}

// --------------------------------------------------
// PRODUCTS SERVICE (CRUD WRAPPERS)
// --------------------------------------------------
export async function saveProduct(product: Product): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const cleaned = removeUndefined(product);
    await setDoc(doc(db, "products", product.id), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addProduct(product: Omit<Product, "id"> & { id?: string }): Promise<string> {
  const path = "products";
  try {
    const dataToSave = {
      name: product.name,
      description: product.description || "No description provided.",
      price: Number(product.price),
      category: product.category,
      image: product.imageUrl || "", // Matches expected structure
      imageUrl: product.imageUrl || "",
      stock: product.quantity !== undefined ? Number(product.quantity) : 10, // Matches expected structure
      quantity: product.quantity !== undefined ? Number(product.quantity) : 10,
      originalPrice: product.originalPrice ? Number(product.originalPrice) : Number(product.price),
      isSale: product.isSale || false,
      discountPercent: product.discountPercent || 0,
      imageUrls: product.imageUrls || [],
      rating: product.rating !== undefined ? Number(product.rating) : 5.0,
      reviewCount: product.reviewCount !== undefined ? Number(product.reviewCount) : 0,
      sizes: product.sizes || [],
      colors: product.colors || [],
      features: product.features || [],
      zoomMaterial: product.zoomMaterial || "Premium Crepe",
      createdAt: new Date().toISOString() // Matches expected structure
    };
    
    console.log("Saving new product via addDoc inside firestoreService...", dataToSave);
    const cleaned = removeUndefined(dataToSave);
    const docRef = await addDoc(collection(db, "products"), cleaned);
    console.log("Successfully created product document in Firestore:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Detailed Firestore Error in addProduct:", error);
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, "products", productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --------------------------------------------------
// CATEGORIES SERVICE
// --------------------------------------------------
export async function saveCategory(category: Category): Promise<void> {
  const path = `categories/${category.id}`;
  try {
    const cleaned = removeUndefined(category);
    await setDoc(doc(db, "categories", category.id), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, "categories", categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --------------------------------------------------
// REVIEWS SERVICE
// --------------------------------------------------
export async function saveReview(review: Review): Promise<void> {
  const path = `reviews/${review.id}`;
  try {
    const cleaned = removeUndefined(review);
    await setDoc(doc(db, "reviews", review.id), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteReview(reviewId: string): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, "reviews", reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --------------------------------------------------
// BLOG POSTS SERVICE
// --------------------------------------------------
export async function saveBlogPost(post: BlogPost): Promise<void> {
  const path = `blogs/${post.id}`;
  try {
    const cleaned = removeUndefined(post);
    await setDoc(doc(db, "blogs", post.id), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBlogPost(postId: string): Promise<void> {
  const path = `blogs/${postId}`;
  try {
    await deleteDoc(doc(db, "blogs", postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --------------------------------------------------
// HERO SLIDES SERVICE
// --------------------------------------------------
export async function saveHeroSlide(slide: HeroSlide): Promise<void> {
  const path = `slides/${slide.id}`;
  try {
    const cleaned = removeUndefined(slide);
    await setDoc(doc(db, "slides", slide.id), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteHeroSlide(slideId: string): Promise<void> {
  const path = `slides/${slideId}`;
  try {
    await deleteDoc(doc(db, "slides", slideId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --------------------------------------------------
// ORDERS SERVICE
// --------------------------------------------------
export async function saveOrder(order: any): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    const cleaned = removeUndefined(order);
    await setDoc(doc(db, "orders", order.id), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, "orders", orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --------------------------------------------------
// INQUIRIES SERVICE
// --------------------------------------------------
export async function saveInquiry(inquiry: any): Promise<void> {
  const path = `inquiries/${inquiry.id}`;
  try {
    const cleaned = removeUndefined(inquiry);
    await setDoc(doc(db, "inquiries", inquiry.id), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteInquiry(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, "inquiries", inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --------------------------------------------------
// GUEST/USER CARTS AND WISHLISTS WRITERS
// --------------------------------------------------
export async function saveUserCart(userIdOrDeviceId: string, items: CartItem[]): Promise<void> {
  const path = `carts/${userIdOrDeviceId}`;
  try {
    await setDoc(doc(db, "carts", userIdOrDeviceId), { 
      items, 
      updatedAt: new Date().toISOString() 
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserWishlist(userIdOrDeviceId: string, items: Product[]): Promise<void> {
  const path = `wishlists/${userIdOrDeviceId}`;
  try {
    await setDoc(doc(db, "wishlists", userIdOrDeviceId), { 
      items, 
      updatedAt: new Date().toISOString() 
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --------------------------------------------------
// GENERAL SETTINGS CRUD WRITERS
// --------------------------------------------------
export async function saveGeneralSettings(settings: {
  socialLinks: { instagram: string; facebook: string; tiktok: string; imo?: string };
  telegramRecipient: string;
  cbeAccount: string;
  telebirrNumber: string;
  logoUrl: string;
  lowStockThreshold?: number;
}): Promise<void> {
  const path = "settings/general";
  try {
    const cleaned = removeUndefined(settings);
    await setDoc(doc(db, "settings", "general"), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveInstagramSettings(settings: {
  posts: any[];
  accessToken: string;
  handle: string;
}): Promise<void> {
  const path = "settings/instagram";
  try {
    const cleaned = removeUndefined(settings);
    await setDoc(doc(db, "settings", "instagram"), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveStoreConfig(config: any): Promise<void> {
  const path = "settings/store_config";
  try {
    const cleaned = removeUndefined(config);
    await setDoc(doc(db, "settings", "store_config"), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --------------------------------------------------
// INDIVIDUAL ADMIN SCHEMAS (COUPONS, STOCK, SUBSCRIBERS, LOGS)
// --------------------------------------------------
export async function saveCoupon(coupon: any): Promise<void> {
  const path = `coupons/${coupon.id}`;
  try {
    const cleaned = removeUndefined(coupon);
    await setDoc(doc(db, "coupons", coupon.id), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCoupon(couponId: string): Promise<void> {
  const path = `coupons/${couponId}`;
  try {
    await deleteDoc(doc(db, "coupons", couponId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveStockMovement(movement: any): Promise<void> {
  const path = `stock_movements/${movement.id}`;
  try {
    const cleaned = removeUndefined(movement);
    await setDoc(doc(db, "stock_movements", movement.id), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAdminLog(log: any): Promise<void> {
  const path = `admin_logs/${log.id}`;
  try {
    const cleaned = removeUndefined(log);
    await setDoc(doc(db, "admin_logs", log.id), cleaned, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSubscriber(email: string): Promise<void> {
  const subId = email.replace(/[.@]/g, '_');
  const path = `subscribers/${subId}`;
  try {
    await setDoc(doc(db, "subscribers", subId), {
      email,
      subscribedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSubscriber(email: string): Promise<void> {
  const subId = email.replace(/[.@]/g, '_');
  const path = `subscribers/${subId}`;
  try {
    await deleteDoc(doc(db, "subscribers", subId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
