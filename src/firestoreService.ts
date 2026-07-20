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
  addDoc,
  getDocFromServer
} from "firebase/firestore";
import { db, auth } from "./firebaseConfig";
import { Product, Category, Review, BlogPost, HeroSlide, CartItem } from "./types";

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
    const testDocRef = doc(db, 'test', 'connection');
    await getDocFromServer(testDocRef);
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
  // Minimal bootstrap for necessary general configurations only
  try {
    const genSettingsRef = doc(db, "settings", "general");
    const genSnap = await getDoc(genSettingsRef);
    if (!genSnap.exists()) {
      console.log("Initializing minimal general settings in Firestore...");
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
        logoUrl: "",
        lowStockThreshold: 5,
        cloudinaryConfig: {
          cloudName: "wsmfiodu",
          uploadPreset: "ml_default",
          apiKey: "519148224756778",
          apiSecret: "aDFsCMbERz-MevSguHZUKnJ4QzQ"
        }
      });
    }
  } catch (err) {
    console.warn("Skipped seeding settings:", err);
  }

  try {
    const storeConfigRef = doc(db, "settings", "store_config");
    const storeSnap = await getDoc(storeConfigRef);
    if (!storeSnap.exists()) {
      console.log("Initializing minimal store configuration in Firestore...");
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
    console.warn("Skipped seeding store configuration:", err);
  }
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

    // Auto subscribe / log the customer
    if (order.email || order.phone) {
      const isGenericPosEmail = order.email === "pos_sale@hawlet.com";
      const hasPhone = order.phone && order.phone !== "N/A";
      const emailToUse = isGenericPosEmail && hasPhone ? "" : order.email;
      await saveSubscriber(emailToUse, order.phone || "", order.fullName || "", "Customer Checkout");
    }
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

export async function saveSubscriber(email: string, phone: string = "", fullName: string = "", source: string = "Newsletter"): Promise<void> {
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanPhone = (phone || "").trim();
  const cleanName = (fullName || "").trim();
  
  if (!cleanEmail && !cleanPhone) return; // Need at least email or phone
  
  const subId = cleanEmail ? cleanEmail.replace(/[.@]/g, '_') : `phone_${cleanPhone.replace(/[^0-9]/g, '')}`;
  const path = `subscribers/${subId}`;
  try {
    await setDoc(doc(db, "subscribers", subId), {
      email: cleanEmail || `${cleanPhone}@phone-subscriber.com`,
      phone: cleanPhone,
      fullName: cleanName,
      source: source || "Newsletter",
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
