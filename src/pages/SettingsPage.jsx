import { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SaveStatusBanner } from '../components/SaveStatusBanner';
import { UserAvatar } from '../components/UserAvatar';
import { useApp } from '../context/AppContext';

const CROP_OPTIONS = ['Tomato', 'Onion', 'Maize', 'Byadgi Chilli'];

function resizeImageToDataUrl(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function SettingsPage() {
  const { settings, setSettings, language, setLanguage, saveProfileToFirestore } = useApp();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [avatarError, setAvatarError] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarError('');
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please choose a valid image file (JPG, PNG, or WebP).');
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      const next = { ...form, avatarUrl: dataUrl };
      setForm(next);
      setSettings((prev) => ({ ...prev, avatarUrl: dataUrl }));
      setSaveStatus({ type: 'success', text: 'Profile photo updated.' });
    } catch (err) {
      setAvatarError(err?.message || 'Could not load the selected image.');
    }
  };

  const handleAvatarRemove = () => {
    setAvatarError('');
    setForm((prev) => ({ ...prev, avatarUrl: '' }));
    setSettings((prev) => ({ ...prev, avatarUrl: '' }));
    setSaveStatus({ type: 'success', text: 'Profile photo removed.' });
  };

  const toggleCrop = (cropName) => {
    setForm((prev) => {
      const exists = prev.preferredCrops.includes(cropName);
      return {
        ...prev,
        preferredCrops: exists
          ? prev.preferredCrops.filter((c) => c !== cropName)
          : [...prev.preferredCrops, cropName],
      };
    });
    setSaveStatus(null);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setSaveStatus({ type: 'error', text: 'Full Name cannot be empty.' });
      return;
    }
    setSaving(true);
    setSaveStatus(null);
    try {
      const cleaned = { ...form, name: form.name.trim() };
      const res = await saveProfileToFirestore(cleaned, language);
      if (res.ok) {
        setSaveStatus({ type: 'success', text: 'Profile and notification preferences saved to Cloud Firestore.' });
      } else if (res.reason === 'offline') {
        setSaveStatus({ type: 'auth', text: 'Saved locally. Connect to the internet to sync preferences to Cloud Firestore.' });
      } else {
        setSaveStatus({ type: 'auth', text: 'Saved locally. Sign in with your email or phone number to sync to Cloud Firestore.' });
      }
    } catch (err) {
      setSaveStatus({ type: 'error', text: err?.message || 'Failed to save profile to Cloud Firestore.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      {/* Header & Save Button */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Settings &amp; User Profile</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Manage your account role, preferred crops, region, language, and notification settings.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">save</span>
          <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
        </button>
      </section>

      <SaveStatusBanner status={saveStatus} />

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Profile & Role */}
        <article className="xl:col-span-6 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-outline-variant">
            <div className="flex items-center gap-4">
              <UserAvatar src={form.avatarUrl} name={form.name} size="lg" />
              <div>
                <h2 className="font-headline text-title-lg text-on-surface">{form.name}</h2>
                <p className="font-body text-body-sm text-on-surface-variant">{form.org}</p>
                {avatarError && <p className="font-body text-body-sm text-error mt-1">{avatarError}</p>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface font-label text-label-md cursor-pointer transition-colors duration-state-change">
                <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">photo_camera</span>
                <span>{form.avatarUrl ? 'Change Photo' : 'Choose Photo'}</span>
                <input type="file" accept="image/*" onChange={handleAvatarSelect} className="hidden" />
              </label>
              {form.avatarUrl && (
                <button
                  type="button"
                  onClick={handleAvatarRemove}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-outline-variant bg-surface hover:bg-error-container hover:text-on-error-container text-on-surface-variant font-label text-label-md transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">Account Role</span>
              <select
                value={form.role}
                onChange={(e) => {
                  setForm({ ...form, role: e.target.value });
                  setSaveStatus(null);
                }}
                className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option>Farmer</option>
                <option>Trader / Wholesaler</option>
                <option>FPO Coordinator</option>
              </select>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">Full Name</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    setSaveStatus(null);
                  }}
                  className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">Phone Number</span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => {
                    setForm({ ...form, phone: e.target.value });
                    setSaveStatus(null);
                  }}
                  className="rounded border border-outline-variant bg-background px-3 py-2 font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">Preferred Region</span>
              <select
                value={form.region}
                onChange={(e) => {
                  setForm({ ...form, region: e.target.value });
                  setSaveStatus(null);
                }}
                className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option>Karnataka North &amp; Central (Hubballi, Dharwad, Belagavi)</option>
                <option>South Karnataka (Bengaluru, Kolar, Mysuru)</option>
                <option>Kalyana Karnataka (Kalaburagi, Bidar, Raichur)</option>
                <option>Coastal &amp; Malnad (Mangaluru, Shivamogga, Udupi)</option>
                <option>All Karnataka (8 APMC Cities)</option>
              </select>
            </label>
          </div>
        </article>

        {/* Crops, Language & Notification Preferences */}
        <article className="xl:col-span-6 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5">
          <h2 className="font-headline text-title-lg text-on-surface">Crops, Language &amp; Notifications</h2>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Preferred Crops</span>
            <div className="flex flex-wrap gap-3">
              {CROP_OPTIONS.map((cropName) => {
                const checked = form.preferredCrops.includes(cropName);
                return (
                  <label
                    key={cropName}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded border border-outline-variant bg-background cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCrop(cropName)}
                      className="rounded border-outline-variant text-primary focus:ring-primary"
                    />
                    <span className="font-body text-body-md text-on-surface">{cropName}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Interface Language</span>
            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                setSaveStatus(null);
              }}
              className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="en">English (EN)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
            </select>
          </label>

          <div className="flex flex-col gap-3 pt-2 border-t border-outline-variant">
            <span className="font-label text-label-md text-on-surface-variant">Notification Preferences</span>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="font-body text-body-md text-on-surface">Price Threshold Alerts (SMS &amp; App)</span>
              <input
                type="checkbox"
                checked={form.notifyPriceAlerts}
                onChange={(e) => {
                  setForm({ ...form, notifyPriceAlerts: e.target.checked });
                  setSaveStatus(null);
                }}
                className="rounded border-outline-variant text-primary focus:ring-primary"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="font-body text-body-md text-on-surface">Surplus &amp; Price-Crash Risk Warnings</span>
              <input
                type="checkbox"
                checked={form.notifyCrashRisk}
                onChange={(e) => {
                  setForm({ ...form, notifyCrashRisk: e.target.checked });
                  setSaveStatus(null);
                }}
                className="rounded border-outline-variant text-primary focus:ring-primary"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="font-body text-body-md text-on-surface">Buyer Inquiry Notifications</span>
              <input
                type="checkbox"
                checked={form.notifyBuyerInquiry}
                onChange={(e) => {
                  setForm({ ...form, notifyBuyerInquiry: e.target.checked });
                  setSaveStatus(null);
                }}
                className="rounded border-outline-variant text-primary focus:ring-primary"
              />
            </label>
          </div>
        </article>
      </section>
    </AppShell>
  );
}
