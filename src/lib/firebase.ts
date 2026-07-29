import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDCIYILyEyMAIqrC_nWpJqVI0GiXI7iefI",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "quan-ly-tai-khoan-9a83d.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "quan-ly-tai-khoan-9a83d",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "quan-ly-tai-khoan-9a83d.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "261958136863",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:261958136863:web:810e5083b51cd5076a512a",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-P6BLN3QYNM"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);

const customDbId = import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID;
export const db = customDbId ? getFirestore(app, customDbId) : getFirestore(app);

export default app;
