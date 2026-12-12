import { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ALERT_HISTORY,
  INITIAL_ALERTS,
  INITIAL_CSV_ROWS,
  INITIAL_IMPORT_HISTORY,
  INITIAL_INQUIRIES,
  INITIAL_LISTINGS,
} from '../data/agriData';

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
  const [selectedDate, setSelectedDate] = useState(saved.selectedDate || '2026-12-12');
  const [alerts, setAlerts] = useState(saved.alerts || INITIAL_ALERTS);
  const [alertHistory, setAlertHistory] = useState(saved.alertHistory || INITIAL_ALERT_HISTORY);
  const [listings, setListings] = useState(saved.listings || INITIAL_LISTINGS);
  const [inquiries, setInquiries] = useState(saved.inquiries || INITIAL_INQUIRIES);
  const [csvRows, setCsvRows] = useState(saved.csvRows || INITIAL_CSV_ROWS);
  const [importHistory, setImportHistory] = useState(saved.importHistory || INITIAL_IMPORT_HISTORY);
  const [settings, setSettings] = useState(saved.settings || defaultSettings);
  const [authUser, setAuthUser] = useState(
    saved.authUser !== undefined
      ? saved.authUser
      : { identifier: 'ramesh.gowda@agrismart.in', name: defaultSettings.name, role: defaultSettings.role, method: 'password' }
  );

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
          authUser,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [language, selectedCrop, selectedRegion, selectedDate, alerts, alertHistory, listings, inquiries, csvRows, importHistory, settings, authUser]);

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

  const signIn = ({ identifier, name, role, method = 'password' }) => {
    const resolvedName = name || (identifier?.includes('ramesh') ? 'Ramesh Gowda' : identifier?.split('@')[0] || settings.name);
    const resolvedRole = role || settings.role;
    setAuthUser({ identifier, name: resolvedName, role: resolvedRole, method });
    setSettings((prev) => ({
      ...prev,
      name: resolvedName,
      role: resolvedRole,
      phone: identifier?.startsWith('+') || /^\d/.test(identifier || '') ? identifier : prev.phone,
    }));
  };

  const signOut = () => {
    setAuthUser(null);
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
    authUser,
    signIn,
    signOut,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
