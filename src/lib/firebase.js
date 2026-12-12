import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyA01MAeOcq-TcgfbTkhbfu8tpvDLTXgzEo',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'agri-safe-64b4d.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'agri-safe-64b4d',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'agri-safe-64b4d.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '258822249855',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:258822249855:web:b055e50b49adb44cbe4e4a',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-FWTJK5HK9D',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
