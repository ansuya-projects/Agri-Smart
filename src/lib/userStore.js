import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';

export const ACTIVITY_TYPES = {
  SEARCH: 'crop_price_search',
  PREDICTION: 'crop_price_prediction',
  COMPARISON: 'market_comparison',
  REPORT: 'saved_report',
  PROFILE: 'profile_update',
};

export async function fetchUserProfile(uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function saveUserProfile(uid, profile, authMethod = 'email') {
  if (!uid) throw new Error('User must be signed in to save profile.');
  const ref = doc(db, 'users', uid);
  const existing = await getDoc(ref);

  const sanitized = {
    uid,
    displayName: String(profile.name || 'AgriSmart User').trim().slice(0, 120) || 'AgriSmart User',
    role: String(profile.role || 'Farmer').trim().slice(0, 60) || 'Farmer',
    region: String(profile.region || 'Karnataka North & Central (Hubballi, Dharwad, Belagavi)').trim().slice(0, 120),
    preferredCrops: Array.isArray(profile.preferredCrops) ? profile.preferredCrops.slice(0, 25).map(String) : [],
    language: profile.language === 'kn' ? 'kn' : 'en',
    notifyPriceAlerts: Boolean(profile.notifyPriceAlerts),
    notifyCrashRisk: Boolean(profile.notifyCrashRisk),
    notifyBuyerInquiry: Boolean(profile.notifyBuyerInquiry),
    authMethod: ['email', 'phone', 'password', 'signup'].includes(authMethod) ? authMethod : 'email',
    updatedAt: serverTimestamp(),
  };

  if (existing.exists()) {
    await updateDoc(ref, {
      ...sanitized,
      createdAt: existing.data().createdAt,
    });
  } else {
    await setDoc(ref, {
      ...sanitized,
      createdAt: serverTimestamp(),
    });
  }
}

export async function saveUserActivity(uid, activity) {
  if (!uid) throw new Error('User must be signed in to save activities.');
  const payload = {
    uid,
    type: String(activity.type || ACTIVITY_TYPES.REPORT),
    title: String(activity.title || 'Saved Activity').trim().slice(0, 160),
    summary: String(activity.summary || '').trim().slice(0, 500),
    cropId: String(activity.cropId || '').trim().slice(0, 60),
    cropName: String(activity.cropName || '').trim().slice(0, 100),
    marketName: String(activity.marketName || '').trim().slice(0, 120),
    route: String(activity.route || '/dashboard').trim().slice(0, 80),
    metrics: activity.metrics && typeof activity.metrics === 'object' ? activity.metrics : {},
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'users', uid, 'activities'), payload);
  return docRef.id;
}

export async function fetchUserActivities(uid, maxItems = 25) {
  if (!uid) return [];
  const q = query(
    collection(db, 'users', uid, 'activities'),
    orderBy('createdAt', 'desc'),
    limit(maxItems)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchUserActivitiesByDate(uid, dateStr) {
  if (!uid || !dateStr) return [];
  const q = query(
    collection(db, 'users', uid, 'activities'),
    where('metrics.date', '==', dateStr)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteUserActivity(uid, activityId) {
  if (!uid || !activityId) throw new Error('Missing user or activity ID.');
  await deleteDoc(doc(db, 'users', uid, 'activities', activityId));
}
