import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { CROPS, formatINR } from '../data/agriData';

export function PriceAlerts() {
  const { alerts, addAlert, toggleAlert, deleteAlert, alertHistory } = useApp();
  const [crop, setCrop] = useState('Tomato (Hybrid)');
  const [market, setMarket] = useState('Bengaluru');
  const [direction, setDirection] = useState('Price Increases Above');
  const [price, setPrice] = useState(3200);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericPrice = Math.max(100, Number(price) || 3200);
    addAlert({ crop, market, direction, price: numericPrice });
  };

  return (
    <AppShell>
      <section className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-surface">Price Alerts &amp; Threshold Rules</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Get instant notifications when APMC modal prices cross your target selling or buying thresholds.
        </p>
      </section>

      {/* Create New Alert Rule */}
      <section className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
        <h2 className="font-headline text-title-lg text-on-surface mb-4">Create Price Alert</h2>
        <form className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Select Crop</span>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Select Market</span>
            <select
              value={market}
              onChange={(e) => setMarket(e.target.value)}
              className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="Bengaluru">Bengaluru</option>
              <option value="Hubballi">Hubballi</option>
              <option value="Dharwad">Dharwad</option>
              <option value="Belagavi">Belagavi</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Alert Condition</span>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="Price Increases Above">Price Increases Above</option>
              <option value="Price Decreases Below">Price Decreases Below</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Target Price (₹/qtl)</span>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="rounded border border-outline-variant bg-background px-3 py-2 font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_alert</span>
            <span>Create Alert</span>
          </button>
        </form>
      </section>

      {/* Active Alerts + Alert History */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <article className="xl:col-span-6 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-on-surface">Configured Price Alerts</h2>
          <div className="divide-y divide-outline-variant">
            {alerts.map((a) => (
              <div key={a.id} className="py-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-label text-label-lg text-on-surface">{a.crop} • {a.market}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Notify when {a.direction.toLowerCase()} {formatINR(a.price)}/qtl
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={a.enabled}
                      onChange={() => toggleAlert(a.id)}
                      className="rounded border-outline-variant text-primary focus:ring-primary"
                    />
                    <span className={`font-label text-label-sm ${a.enabled ? 'text-success' : 'text-on-surface-variant'}`}>
                      {a.enabled ? 'Enabled' : 'Paused'}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => deleteAlert(a.id)}
                    aria-label={`Delete alert for ${a.crop}`}
                    className="p-1 text-outline hover:text-error"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="xl:col-span-6 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-on-surface">Recent Alert History</h2>
          <div className="divide-y divide-outline-variant">
            {alertHistory.map((h) => (
              <div key={h.id} className="py-3.5 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`material-symbols-outlined text-[18px] mt-0.5 ${
                      h.tone === 'error'
                        ? 'text-error'
                        : h.tone === 'warning'
                        ? 'text-warning'
                        : h.tone === 'accent'
                        ? 'text-on-accent-container'
                        : 'text-success'
                    }`}
                    aria-hidden="true"
                  >
                    {h.icon}
                  </span>
                  <div>
                    <p className="font-label text-label-md text-on-surface">{h.message}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">{h.time}</p>
                  </div>
                </div>
                <StatusPill tone={h.tone}>{h.status}</StatusPill>
              </div>
            ))}
          </div>
        </article>
      </section>
    </AppShell>
  );
}
