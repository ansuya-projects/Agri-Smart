import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyANU3yy5ljXsOIDxDdIOBiZ8dBEZWkSu3s',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'agri-smart-172e1.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'agri-smart-172e1',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'agri-smart-172e1.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '768765927166',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:768765927166:web:fbb87c1122e2e9baad4faf',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-MTKPP0RB01',
};

// Prevent duplicate Firebase initialization across Vite HMR reloads
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export function getFirebaseDiagnostics() {
  return {
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain,
    hasApiKey: Boolean(firebaseConfig.apiKey),
    usingAuthEmulator: Boolean(auth.emulatorConfig),
  };
}

export { app, auth, db };
