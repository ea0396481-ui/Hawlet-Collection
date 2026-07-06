import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import appletConfig from "../firebase-applet-config.json";

const metaEnv = (import.meta as any).env || {};

export const firebaseConfig = {
  apiKey: appletConfig.apiKey || metaEnv.VITE_FIREBASE_API_KEY || "AIzaSyCl9i9zuObDwFe@ylzV0iA_QehrT4ZcIGs",
  authDomain: appletConfig.authDomain || metaEnv.VITE_FIREBASE_AUTH_DOMAIN || "hawlet-collection.firebaseapp.com",
  projectId: appletConfig.projectId || metaEnv.VITE_FIREBASE_PROJECT_ID || "hawlet-collection",
  storageBucket: appletConfig.storageBucket || metaEnv.VITE_FIREBASE_STORAGE_BUCKET || "hawlet-collection.firebasestorage.app",
  messagingSenderId: appletConfig.messagingSenderId || metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || "73195393732",
  appId: appletConfig.appId || metaEnv.VITE_FIREBASE_APP_ID || "1:73195393732:web:860fef634d528ffe062191"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services with custom database ID if available
const databaseId = appletConfig.firestoreDatabaseId || metaEnv.VITE_FIREBASE_DATABASE_ID;
export const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
