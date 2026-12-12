import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import {
  INITIAL_ALERT_HISTORY,
  INITIAL_ALERTS,
  INITIAL_CSV_ROWS,
  INITIAL_IMPORT_HISTORY,
  INITIAL_INQUIRIES,
  INITIAL_LISTINGS,
} from '../data/agriData';
import { LATEST_RECORDED_DATE, getCropSnapshotForDate, parseIsoDateParts, toLocalIsoDate } from '../lib/dateData';
import { auth } from '../lib/firebase';
import {
  ACTIVITY_TYPES,
  deleteUserActivity,
  fetchUserActivities,
  fetchUserActivitiesByDate,
  fetchUserProfile,
  saveUserActivity,
  saveUserProfile,
} from '../lib/userStore';

const STORAGE_KEY = 'agrismart_app_state_v1';

const defaultSettings = {
  role: 'FPO Coordinator',
  name: 'Ramesh Gowda',
  org: 'Navodaya Farmers Producer Organization • Hubballi',
  phone: '+91 98450 12345',
  region: 'Karnataka North & Central (Hubballi, Dharwad, Belagavi)',
  preferredCrops: ['Tomato', 'Onion', 'Byadgi Chilli'],
  notifyPriceAlerts: true,
  notifyCrashRisk: true,
  notifyBuyerInquiry: true,
  avatarUrl: '',
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage read error
  }
  return {};
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const saved = loadInitialState();

  const [language, setLanguage] = useState(saved.language || 'en');
  const [selectedCrop, setSelectedCrop] = useState(saved.selectedCrop || 'tomato');
  const [selectedRegion, setSelectedRegion] = useState(saved.selectedRegion || 'all');
  const [selectedDate, setSelectedDateState] = useState(() =>
    parseIsoDateParts(saved.selectedDate) ? saved.selectedDate : LATEST_RECORDED_DATE
  );
  const setSelectedDate = useCallback((nextDate) => {
    if (typeof nextDate === 'string' && parseIsoDateParts(nextDate)) {
      setSelectedDateState(nextDate);
    }
  }, []);
  const [alerts, setAlerts] = useState(saved.alerts || INITIAL_ALERTS);
  const [alertHistory, setAlertHistory] = useState(saved.alertHistory || INITIAL_ALERT_HISTORY);
  const [listings, setListings] = useState(saved.listings || INITIAL_LISTINGS);
  const [inquiries, setInquiries] = useState(saved.inquiries || INITIAL_INQUIRIES);
  const [csvRows, setCsvRows] = useState(saved.csvRows || INITIAL_CSV_ROWS);
  const [importHistory, setImportHistory] = useState(saved.importHistory || INITIAL_IMPORT_HISTORY);
  const [settings, setSettings] = useState(saved.settings || defaultSettings);

  // Firebase Auth & Firestore private user state
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [userActivities, setUserActivities] = useState([]);
  const [dateActivities, setDateActivities] = useState([]);
  const [dateActivitiesLoading, setDateActivitiesLoading] = useState(false);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [activitiesError, setActivitiesError] = useState('');

  // Network & PWA Install state
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [installPromptEvent, setInstallPromptEvent] = useState(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPromptEvent(e);
    };
    const onInstalled = () => setInstallPromptEvent(null);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!installPromptEvent) return false;
    installPromptEvent.prompt();
    const { outcome } = await installPromptEvent.userChoice.catch(() => ({ outcome: 'dismissed' }));
    if (outcome === 'accepted') {
      setInstallPromptEvent(null);
      return true;
    }
    return false;
  }, [installPromptEvent]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          language,
          selectedCrop,
          selectedRegion,
          selectedDate,
          alerts,
          alertHistory,
          listings,
          inquiries,
          csvRows,
          importHistory,
          settings,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [language, selectedCrop, selectedRegion, selectedDate, alerts, alertHistory, listings, inquiries, csvRows, importHistory, settings]);

  const loadUserWorkspace = useCallback(async (fbUser) => {
    if (!fbUser) {
      setUserActivities([]);
      setActivitiesError('');
      return;
    }

    setActivitiesLoading(true);
    setActivitiesError('');
    try {
      const existingProfile = await fetchUserProfile(fbUser.uid);
      if (existingProfile) {
        setSettings((prev) => ({
          ...prev,
          name: existingProfile.displayName || prev.name,
          role: existingProfile.role || prev.role,
          region: existingProfile.region || prev.region,
          preferredCrops: Array.isArray(existingProfile.preferredCrops) ? existingProfile.preferredCrops : prev.preferredCrops,
          notifyPriceAlerts:
            typeof existingProfile.notifyPriceAlerts === 'boolean' ? existingProfile.notifyPriceAlerts : prev.notifyPriceAlerts,
          notifyCrashRisk:
            typeof existingProfile.notifyCrashRisk === 'boolean' ? existingProfile.notifyCrashRisk : prev.notifyCrashRisk,
          notifyBuyerInquiry:
            typeof existingProfile.notifyBuyerInquiry === 'boolean' ? existingProfile.notifyBuyerInquiry : prev.notifyBuyerInquiry,
        }));
        if (existingProfile.language === 'en' || existingProfile.language === 'kn') {
          setLanguage(existingProfile.language);
        }
        setAuthUser({
          uid: fbUser.uid,
          identifier: fbUser.email || fbUser.phoneNumber || fbUser.uid,
          name: existingProfile.displayName || fbUser.displayName || 'AgriSmart User',
          role: existingProfile.role || 'Farmer',
          method: existingProfile.authMethod || (fbUser.phoneNumber ? 'phone' : 'email'),
        });
      } else {
        const fallbackName = fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'AgriSmart User');
        const method = fbUser.phoneNumber ? 'phone' : 'email';
        await saveUserProfile(
          fbUser.uid,
          {
            ...defaultSettings,
            name: fallbackName,
            language: 'en',
          },
          method
        );
        setSettings((prev) => ({ ...prev, name: fallbackName }));
        setAuthUser({
          uid: fbUser.uid,
          identifier: fbUser.email || fbUser.phoneNumber || fbUser.uid,
          name: fallbackName,
          role: defaultSettings.role,
          method,
        });
      }

      const list = await fetchUserActivities(fbUser.uid, 30);
      setUserActivities(list);
    } catch (err) {
      setActivitiesError(
        err?.code === 'permission-denied'
          ? 'Firestore security rules denied access to your private records.'
          : 'Could not load your saved activities from Cloud Firestore.'
      );
    } finally {
      setActivitiesLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser || null);
      setAuthReady(true);
      if (fbUser) {
        loadUserWorkspace(fbUser);
      } else {
        setAuthUser(null);
        setUserActivities([]);
        setActivitiesError('');
      }
    });
    return () => unsub();
  }, [loadUserWorkspace]);

  useEffect(() => {
    let cancelled = false;
    const uid = auth.currentUser?.uid || firebaseUser?.uid;
    if (!uid || !selectedDate || !isOnline) {
      setDateActivities([]);
      setDateActivitiesLoading(false);
      return;
    }

    setDateActivitiesLoading(true);
    fetchUserActivitiesByDate(uid, selectedDate)
      .then((rows) => {
        if (!cancelled) {
          setDateActivities(rows);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDateActivities([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setDateActivitiesLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [firebaseUser, selectedDate, isOnline]);

  const combinedDateActivities = useMemo(() => {
    const byId = new Map();
    dateActivities.forEach((item) => {
      if (item?.id) byId.set(item.id, item);
    });
    userActivities.forEach((item) => {
      const d = item?.metrics?.date || toLocalIsoDate(item?.createdAt);
      if (d === selectedDate && item?.id && !byId.has(item.id)) {
        byId.set(item.id, item);
      }
    });
    return Array.from(byId.values());
  }, [dateActivities, userActivities, selectedDate]);

  const dateSnapshot = useMemo(
    () =>
      getCropSnapshotForDate({
        cropId: selectedCrop,
        selectedDate,
        csvRows,
        dateActivities: combinedDateActivities,
      }),
    [selectedCrop, selectedDate, csvRows, combinedDateActivities]
  );

  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'kn' : 'en'));

  const addAlert = (alert) => {
    const newItem = { ...alert, id: 'a_' + Date.now(), enabled: true };
    setAlerts((prev) => [newItem, ...prev]);
  };

  const toggleAlert = (id) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
  };

  const deleteAlert = (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const addListing = (listing) => {
    setListings((prev) => [{ ...listing, id: 'l_' + Date.now() }, ...prev]);
  };

  const addInquiry = (inquiry) => {
    setInquiries((prev) => [{ ...inquiry, id: 'i_' + Date.now() }, ...prev]);
  };

  const addCsvImport = (filename, parsedRows) => {
    if (parsedRows.length > 0) {
      setCsvRows(parsedRows.slice(0, 50));
    }
    setImportHistory((prev) => [
      {
        id: 'csv_' + Date.now(),
        filename,
        info: `${parsedRows.length} records • Imported ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`,
        status: 'Validated',
      },
      ...prev,
    ]);
  };

  const recordActivity = useCallback(
    async (activity) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return {
          ok: false,
          reason: 'offline',
          message: 'You are offline. Reconnect to the internet to save activities to Cloud Firestore.',
        };
      }
      const uid = auth.currentUser?.uid || firebaseUser?.uid;
      if (!uid) {
        return { ok: false, reason: 'auth-required' };
      }
      try {
        const id = await saveUserActivity(uid, activity);
        const optimistic = {
          id,
          uid,
          ...activity,
          createdAt: new Date(),
        };
        setUserActivities((prev) => [optimistic, ...prev]);
        return { ok: true, id };
      } catch (err) {
        return {
          ok: false,
          reason: err?.code || 'error',
          message: err?.message || 'Failed to save activity to Firestore.',
        };
      }
    },
    [firebaseUser]
  );

  const removeActivity = useCallback(
    async (activityId) => {
      const uid = auth.currentUser?.uid || firebaseUser?.uid;
      if (!uid) return { ok: false, reason: 'auth-required' };
      await deleteUserActivity(uid, activityId);
      setUserActivities((prev) => prev.filter((item) => item.id !== activityId));
      return { ok: true };
    },
    [firebaseUser]
  );

  const refreshActivities = useCallback(async () => {
    const uid = auth.currentUser?.uid || firebaseUser?.uid;
    if (!uid) return;
    setActivitiesLoading(true);
    setActivitiesError('');
    try {
      const list = await fetchUserActivities(uid, 30);
      setUserActivities(list);
    } catch {
      setActivitiesError('Unable to refresh saved activities from Firestore.');
    } finally {
      setActivitiesLoading(false);
    }
  }, [firebaseUser]);

  const saveProfileToFirestore = useCallback(
    async (nextSettings, nextLanguage) => {
      setSettings(nextSettings);
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return { ok: false, reason: 'offline' };
      }
      const uid = auth.currentUser?.uid || firebaseUser?.uid;
      if (!uid) {
        return { ok: false, reason: 'auth-required' };
      }
      const method = auth.currentUser?.phoneNumber ? 'phone' : 'email';
      await saveUserProfile(uid, { ...nextSettings, language: nextLanguage || language }, method);
      setAuthUser((prev) => (prev ? { ...prev, name: nextSettings.name, role: nextSettings.role } : prev));
      await recordActivity({
        type: ACTIVITY_TYPES.PROFILE,
        title: `Updated profile (${nextSettings.role})`,
        summary: `Region: ${nextSettings.region} • Crops: ${(nextSettings.preferredCrops || []).join(', ') || 'None'}`,
        route: '/settings',
        metrics: { language: nextLanguage || language },
      });
      return { ok: true };
    },
    [firebaseUser, language, recordActivity]
  );

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
    } finally {
      setFirebaseUser(null);
      setAuthUser(null);
      setUserActivities([]);
      setDateActivities([]);
    }
  };

  const value = {
    language,
    setLanguage,
    toggleLanguage,
    selectedCrop,
    setSelectedCrop,
    selectedRegion,
    setSelectedRegion,
    selectedDate,
    setSelectedDate,
    alerts,
    addAlert,
    toggleAlert,
    deleteAlert,
    alertHistory,
    listings,
    addListing,
    inquiries,
    addInquiry,
    csvRows,
    importHistory,
    addCsvImport,
    settings,
    setSettings,
    firebaseUser,
    authReady,
    authUser,
    signOut,
    userActivities,
    dateActivities: combinedDateActivities,
    dateActivitiesLoading,
    dateSnapshot,
    activitiesLoading,
    activitiesError,
    recordActivity,
    removeActivity,
    refreshActivities,
    saveProfileToFirestore,
    isOnline,
    canInstall: Boolean(installPromptEvent),
    promptInstall,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
