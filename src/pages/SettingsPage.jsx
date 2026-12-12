import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

const CROP_OPTIONS = ['Tomato', 'Onion', 'Maize', 'Byadgi Chilli'];

export function SettingsPage() {
  const { settings, setSettings, language, setLanguage } = useApp();
  const [form, setForm] = useState(settings);
  const [savedBanner, setSavedBanner] = useState(false);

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
    setSavedBanner(false);
  };

  const handleSave = () => {
    setSettings(form);
    setSavedBanner(true);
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
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">save</span>
          <span>Save Preferences</span>
        </button>
      </section>

      {savedBanner && (
        <div className="p-4 rounded-md bg-success-container text-on-success-container flex items-center gap-3" role="status">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">check_circle</span>
          <span className="font-body text-body-md">Profile and notification preferences updated.</span>
        </div>
      )}

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Profile & Role */}
        <article className="xl:col-span-6 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5">
          <div className="flex items-center gap-4 pb-4 border-b border-outline-variant">
            <img
              src="/images/avatar_profile.jpg"
              alt={form.name}
              className="w-16 h-16 rounded-full object-cover border border-outline-variant"
            />
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">{form.name}</h2>
              <p className="font-body text-body-sm text-on-surface-variant">{form.org}</p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">Account Role</span>
              <select
                value={form.role}
                onChange={(e) => {
                  setForm({ ...form, role: e.target.value });
                  setSavedBanner(false);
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
                    setSavedBanner(false);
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
                    setSavedBanner(false);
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
                  setSavedBanner(false);
                }}
                className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option>Karnataka North &amp; Central (Hubballi, Dharwad, Belagavi)</option>
                <option>South Karnataka (Bengaluru, Kolar, Mysuru)</option>
                <option>All Karnataka</option>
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
                setSavedBanner(false);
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
                  setSavedBanner(false);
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
                  setSavedBanner(false);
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
                  setSavedBanner(false);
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
