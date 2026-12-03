import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAuOHxw2iO5Ha3RKUCrUQjzR3wYfU5Yu8U",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "yatraki.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "yatraki",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "yatraki.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "315534724848",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:315534724848:web:10ed610626af3632eebc35",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-1QCD8HGM6M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export default app;
