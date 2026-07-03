import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  limit,
  writeBatch
} from "firebase/firestore";
import { db } from "./firebaseConfig";
import { Product, Category, Review, BlogPost, HeroSlide, CartItem } from "./types";
import { PRODUCTS, CATEGORIES } from "./data";

// Helper to convert Firestore documents to standard arrays
async function getCollectionData<T>(collectionName: string): Promise<T[]> {
  try {
    const colRef = collection(db, collectionName);
    const snapshot = await getDocs(colRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as T));
  } catch (error) {
    console.error(`Error fetching collection ${collectionName}:`, error);
    throw error;
  }
}

// --------------------------------------------------
// AUTO-SEEDING UTILITIES
// --------------------------------------------------
export async function seedFirestoreIfEmpty(): Promise<void> {
  try {
    // 1. Seed Categories if empty
    const categoriesRef = collection(db, "categories");
    const catSnap = await getDocs(query(categoriesRef, limit(1)));
    if (catSnap.empty) {
      console.log("Seeding categories to Firestore...");
      const batch = writeBatch(db);
      CATEGORIES.forEach((cat) => {
        const docRef = doc(db, "categories", cat.id);
        batch.set(docRef, cat);
      });
      await batch.commit();
    }

    // 2. Seed Products if empty
    const productsRef = collection(db, "products");
    const prodSnap = await getDocs(query(productsRef, limit(1)));
    if (prodSnap.empty) {
      console.log("Seeding products to Firestore...");
      const batch = writeBatch(db);
      PRODUCTS.forEach((prod) => {
        const docRef = doc(db, "products", prod.id);
        batch.set(docRef, prod);
      });
      await batch.commit();
    }

    console.log("Firestore seeding checks complete.");
  } catch (err) {
    console.error("Error during Firestore auto-seeding:", err);
  }
}

// --------------------------------------------------
// PRODUCTS SERVICE
// --------------------------------------------------
export async function fetchProducts(): Promise<Product[]> {
  return await getCollectionData<Product>("products");
}

export async function saveProduct(product: Product): Promise<void> {
  const docRef = doc(db, "products", product.id);
  await setDoc(docRef, product, { merge: true });
}

export async function deleteProduct(productId: string): Promise<void> {
  const docRef = doc(db, "products", productId);
  await deleteDoc(docRef);
}

// --------------------------------------------------
// CATEGORIES SERVICE
// --------------------------------------------------
export async function fetchCategories(): Promise<Category[]> {
  return await getCollectionData<Category>("categories");
}

export async function saveCategory(category: Category): Promise<void> {
  const docRef = doc(db, "categories", category.id);
  await setDoc(docRef, category, { merge: true });
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const docRef = doc(db, "categories", categoryId);
  await deleteDoc(docRef);
}

// --------------------------------------------------
// REVIEWS SERVICE
// --------------------------------------------------
export async function fetchReviews(): Promise<Review[]> {
  return await getCollectionData<Review>("reviews");
}

export async function saveReview(review: Review): Promise<void> {
  const docRef = doc(db, "reviews", review.id);
  await setDoc(docRef, review, { merge: true });
}

export async function deleteReview(reviewId: string): Promise<void> {
  const docRef = doc(db, "reviews", reviewId);
  await deleteDoc(docRef);
}

// --------------------------------------------------
// BLOG POSTS SERVICE
// --------------------------------------------------
export async function fetchBlogPosts(): Promise<BlogPost[]> {
  return await getCollectionData<BlogPost>("blogs");
}

export async function saveBlogPost(post: BlogPost): Promise<void> {
  const docRef = doc(db, "blogs", post.id);
  await setDoc(docRef, post, { merge: true });
}

export async function deleteBlogPost(postId: string): Promise<void> {
  const docRef = doc(db, "blogs", postId);
  await deleteDoc(docRef);
}

// --------------------------------------------------
// HERO SLIDES SERVICE
// --------------------------------------------------
export async function fetchHeroSlides(): Promise<HeroSlide[]> {
  return await getCollectionData<HeroSlide>("slides");
}

export async function saveHeroSlide(slide: HeroSlide): Promise<void> {
  const docRef = doc(db, "slides", slide.id);
  await setDoc(docRef, slide, { merge: true });
}

export async function deleteHeroSlide(slideId: string): Promise<void> {
  const docRef = doc(db, "slides", slideId);
  await deleteDoc(docRef);
}

// --------------------------------------------------
// ORDERS SERVICE
// --------------------------------------------------
export async function fetchOrders(): Promise<any[]> {
  return await getCollectionData<any>("orders");
}

export async function saveOrder(order: any): Promise<void> {
  const docRef = doc(db, "orders", order.id);
  await setDoc(docRef, order, { merge: true });
}

export async function deleteOrder(orderId: string): Promise<void> {
  const docRef = doc(db, "orders", orderId);
  await deleteDoc(docRef);
}

// --------------------------------------------------
// INQUIRIES SERVICE
// --------------------------------------------------
export async function fetchInquiries(): Promise<any[]> {
  return await getCollectionData<any>("inquiries");
}

export async function saveInquiry(inquiry: any): Promise<void> {
  const docRef = doc(db, "inquiries", inquiry.id);
  await setDoc(docRef, inquiry, { merge: true });
}

export async function deleteInquiry(inquiryId: string): Promise<void> {
  const docRef = doc(db, "inquiries", inquiryId);
  await deleteDoc(docRef);
}

// --------------------------------------------------
// CART & WISHLIST RETRIEVAL & SYNCHRONIZATION
// --------------------------------------------------
export async function getUserCart(userId: string): Promise<CartItem[]> {
  try {
    const docRef = doc(db, "carts", userId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data().items || [];
    }
  } catch (err) {
    console.error("Error fetching user cart:", err);
  }
  return [];
}

export async function saveUserCart(userId: string, items: CartItem[]): Promise<void> {
  const docRef = doc(db, "carts", userId);
  await setDoc(docRef, { items, updatedAt: new Date().toISOString() }, { merge: true });
}

export async function getUserWishlist(userId: string): Promise<Product[]> {
  try {
    const docRef = doc(db, "wishlists", userId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data().items || [];
    }
  } catch (err) {
    console.error("Error fetching user wishlist:", err);
  }
  return [];
}

export async function saveUserWishlist(userId: string, items: Product[]): Promise<void> {
  const docRef = doc(db, "wishlists", userId);
  await setDoc(docRef, { items, updatedAt: new Date().toISOString() }, { merge: true });
}
