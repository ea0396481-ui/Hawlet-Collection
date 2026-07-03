import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User,
  updateProfile
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "./firebaseConfig";

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: "admin" | "user";
  createdAt: string;
  lastLoginAt: string;
}

/**
 * Creates or updates the user profile document in Firestore.
 */
export async function syncUserProfile(user: User, customRole?: "admin" | "user"): Promise<UserProfile> {
  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);
  
  let role: "admin" | "user" = "user";
  // Default certain known admin emails or if they set customRole, or if already admin in db
  if (customRole) {
    role = customRole;
  } else if (userSnap.exists()) {
    role = userSnap.data().role || "user";
  } else if (
    user.email === "meymunamohammed853@gmail.com" || 
    user.email === "admin@hawlet.com" ||
    user.email?.startsWith("admin")
  ) {
    role = "admin";
  }

  const profile: UserProfile = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || user.email?.split("@")[0] || "Hawlet Guest",
    photoURL: user.photoURL || null,
    role,
    createdAt: userSnap.exists() ? userSnap.data().createdAt : new Date().toISOString(),
    lastLoginAt: new Date().toISOString()
  };

  await setDoc(userRef, profile, { merge: true });
  return profile;
}

/**
 * Register a user with email and password
 */
export async function registerWithEmail(email: string, pass: string, name: string): Promise<UserProfile> {
  const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
  await updateProfile(userCredential.user, { displayName: name });
  return await syncUserProfile(userCredential.user);
}

/**
 * Login a user with email and password
 */
export async function loginWithEmail(email: string, pass: string): Promise<UserProfile> {
  const userCredential = await signInWithEmailAndPassword(auth, email, pass);
  return await syncUserProfile(userCredential.user);
}

/**
 * Login a user with Google
 */
export async function loginWithGoogle(): Promise<UserProfile> {
  const userCredential = await signInWithPopup(auth, googleProvider);
  return await syncUserProfile(userCredential.user);
}

/**
 * Sign out user
 */
export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

/**
 * Listen to auth state changes and fetch Firestore profile
 */
export function observeAuthState(callback: (user: UserProfile | null) => void): () => void {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      try {
        const profile = await syncUserProfile(firebaseUser);
        callback(profile);
      } catch (err) {
        console.error("Error fetching user profile from Firestore:", err);
        // Fallback to basic profile if Firestore is restricted/not ready
        callback({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
          role: (firebaseUser.email === "meymunamohammed853@gmail.com" || firebaseUser.email?.startsWith("admin")) ? "admin" : "user",
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        });
      }
    } else {
      callback(null);
    }
  });
}
