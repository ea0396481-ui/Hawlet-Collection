import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const metaEnv = (import.meta as any).env || {};

export const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || "AIzaSyCl9i9zuObDwFe@ylzV0iA_QehrT4ZcIGs",
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || "hawlet-collection.firebaseapp.com",
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || "hawlet-collection",
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || "hawlet-collection.firebasestorage.app",
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || "73195393732",
  appId: metaEnv.VITE_FIREBASE_APP_ID || "1:73195393732:web:860fef634d528ffe062191"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
