import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SaveStatusBanner } from '../components/SaveStatusBanner';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { CROPS, MARKETS, ORIGINS, formatINR, rankMarketsForLoad } from '../data/agriData';
import { ACTIVITY_TYPES } from '../lib/userStore';

export function ProfitCalculator() {
  const { recordActivity } = useApp();
  const [cropId, setCropId] = useState('tomato');
  const [originId, setOriginId] = useState('hubballi');
  const [qty, setQty] = useState(25);
  const [price, setPrice] = useState(3120);
  const [transport, setTransport] = useState(4500);
  const [loading, setLoading] = useState(875);
  const [other, setOther] = useState(500);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const safeQty = Math.max(1, Number(qty) || 1);
  const cropObj = CROPS.find((c) => c.id === cropId) || CROPS[0];
  const gross = Math.round(safeQty * (Number(price) || 0));
  const totalCosts = Math.round((Number(transport) || 0) + (Number(loading) || 0) + (Number(other) || 0));
  const net = gross - totalCosts;
  const perQtl = Math.round(net / safeQty);
  const marginTone = perQtl >= 2000 ? 'success' : perQtl >= 1200 ? 'warning' : 'error';

  const handleSaveProfitReport = async () => {
    setSaving(true);
    setSaveStatus(null);
    const res = await recordActivity({
      type: ACTIVITY_TYPES.REPORT,
      title: `Profit Report: ${cropObj.name} (${safeQty} qtl)`,
      summary: `Gross ${formatINR(gross)} − Costs ${formatINR(totalCosts)} = Net ${formatINR(net)} (${formatINR(perQtl)}/qtl)`,
      cropId: cropObj.id,
      cropName: cropObj.name,
      route: '/profit-calculator',
      metrics: { qty: safeQty, price: Number(price), gross, totalCosts, net, perQtl },
    });
    setSaving(false);
    if (res.ok) {
      setSaveStatus({ type: 'success', text: 'Profit calculation report saved to your Firestore dashboard.' });
    } else if (res.reason === 'auth-required') {
      setSaveStatus({ type: 'auth', text: 'Sign in with your email or phone number to save profit reports.' });
    } else {
      setSaveStatus({ type: 'error', text: res.message || 'Could not save report to Firestore.' });
    }
  };

  const onSelectCrop = (nextCropId, nextOriginId = originId) => {
    setCropId(nextCropId);
    const topMarket = rankMarketsForLoad(nextCropId, nextOriginId, safeQty)[0] || (MARKETS[nextCropId] || MARKETS.tomato)[0];
    setPrice(topMarket.modalPrice);
    setTransport(safeQty * (topMarket.transportPerQtl ?? topMarket.transportByOrigin?.[nextOriginId] ?? 100));
    setLoading(safeQty * topMarket.loadingPerQtl);
    setOther(safeQty * topMarket.cessPerQtl);
  };

  const quickComparisons = rankMarketsForLoad(cropId, originId, safeQty).map((m) => ({
    ...m,
    tr: m.transportPerQtl,
    estNet: m.net,
  }));

  return (
    <AppShell>
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Farmer Profit Calculator</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Enter your crop quantity, expected selling price, and transport expenses to calculate net take-home profit.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSaveProfitReport}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-md transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">bookmark_add</span>
          <span>{saving ? 'Saving...' : 'Save Profit Report'}</span>
        </button>
      </section>

      <SaveStatusBanner status={saveStatus} />

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Inputs Card */}
        <article className="lg:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5">
          <h2 className="font-headline text-title-lg text-on-surface">Enter Crop &amp; Expense Details</h2>

          <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">Crop</span>
                <select
                  value={cropId}
                  onChange={(e) => onSelectCrop(e.target.value, originId)}
                  className="rounded border border-outline-variant bg-background px-3 py-2.5 text-body-lg text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">Origin City</span>
                <select
                  value={originId}
                  onChange={(e) => {
                    setOriginId(e.target.value);
                    onSelectCrop(cropId, e.target.value);
                  }}
                  className="rounded border border-outline-variant bg-background px-3 py-2.5 text-body-lg text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  {ORIGINS.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">Quantity (quintals)</span>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="rounded border border-outline-variant bg-background px-3 py-2.5 font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">Selling Price (₹/qtl)</span>
                <input
                  type="number"
                  min="100"
                  max="30000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="rounded border border-outline-variant bg-background px-3 py-2.5 font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">Transport Cost (Total ₹)</span>
              <input
                type="number"
                min="0"
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
                className="rounded border border-outline-variant bg-background px-3 py-2.5 font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">Loading Charges (Total ₹)</span>
                <input
                  type="number"
                  min="0"
                  value={loading}
                  onChange={(e) => setLoading(e.target.value)}
                  className="rounded border border-outline-variant bg-background px-3 py-2.5 font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">Other Expenses (Total ₹)</span>
                <input
                  type="number"
                  min="0"
                  value={other}
                  onChange={(e) => setOther(e.target.value)}
                  className="rounded border border-outline-variant bg-background px-3 py-2.5 font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>
          </form>
        </article>

        {/* Large Readable Result Cards */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            <article className="bg-primary text-on-primary rounded-md p-6 shadow-sm flex flex-col justify-between gap-2 sm:col-span-2">
              <span className="font-label text-label-md text-primary-container">Estimated Net Revenue (Take-Home)</span>
              <p className="font-headline text-display-lg-mobile lg:text-display-lg text-on-primary tabular-nums">{formatINR(net)}</p>
              <span className="font-body text-body-sm text-primary-container">After deducting transport, loading, and mandi expenses</span>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Gross Revenue</span>
              <p className="font-headline text-headline-lg text-on-surface tabular-nums">{formatINR(gross)}</p>
              <span className="font-body text-body-sm text-on-surface-variant">Quantity × Selling Price</span>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Total Costs</span>
              <p className="font-headline text-headline-lg text-error tabular-nums">{formatINR(totalCosts)}</p>
              <span className="font-body text-body-sm text-on-surface-variant">Transport + Loading + Other</span>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-2 sm:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">Net Profit Per Quintal</span>
                <StatusPill tone={marginTone}>{perQtl >= 2000 ? 'Healthy Margin' : 'Tight Margin'}</StatusPill>
              </div>
              <p className="font-headline text-headline-lg text-success tabular-nums">{formatINR(perQtl)} / qtl</p>
            </article>
          </div>

          <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-headline text-title-lg text-on-surface">Quick Market Comparison ({safeQty} qtl)</h2>
            <div className="divide-y divide-outline-variant">
              {quickComparisons.map((m, idx) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-label text-label-lg text-on-surface">{m.name}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {formatINR(m.modalPrice)}/qtl • Transport {formatINR(m.tr)}/qtl
                    </p>
                  </div>
                  <span className={`font-headline text-title-md tabular-nums ${idx === 0 ? 'text-primary' : 'text-on-surface'}`}>
                    {formatINR(m.estNet)}
                  </span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </AppShell>
  );
}
