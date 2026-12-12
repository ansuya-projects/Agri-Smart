import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { DateUnavailableCard } from '../components/DateUnavailableCard';
import { SaveStatusBanner } from '../components/SaveStatusBanner';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { CROPS, ORIGINS, formatINR } from '../data/agriData';
import { rankMarketsListForLoad } from '../lib/dateData';
import { ACTIVITY_TYPES } from '../lib/userStore';

export function MarketRecommendation() {
  const { selectedCrop, setSelectedCrop, selectedDate, setSelectedDate, dateSnapshot, recordActivity, isOnline } = useApp();
  const [originId, setOriginId] = useState('hubballi');
  const [qty, setQty] = useState(40);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const safeQty = Math.max(1, Number(qty) || 1);
  const cropObj = dateSnapshot.crop;
  const ranked = dateSnapshot.available ? rankMarketsListForLoad(dateSnapshot.markets, originId, safeQty) : [];
  const best = ranked[0] || null;
  const localOriginMarket = ranked.find((m) => m.id === originId) || ranked[ranked.length - 1] || best;
  const advantage = best && localOriginMarket ? best.net - localOriginMarket.net : 0;
  const originObj = ORIGINS.find((o) => o.id === originId) || ORIGINS[0];

  const handleFindAndSave = async (e) => {
    e.preventDefault();
    if (!dateSnapshot.available || !best) {
      setSaveStatus({ type: 'error', text: `No market data available to rank for ${dateSnapshot.formattedDate}.` });
      return;
    }
    setSaving(true);
    setSaveStatus(null);
    const res = await recordActivity({
      type: ACTIVITY_TYPES.COMPARISON,
      title: `Best Market: ${best.shortName} (${cropObj.shortName}, ${dateSnapshot.shortDate})`,
      summary: `${safeQty} qtl from ${originObj.name} on ${dateSnapshot.formattedDate} • Net ${formatINR(best.net)} (${formatINR(Math.max(0, advantage))} above local)`,
      cropId: cropObj.id,
      cropName: cropObj.name,
      marketName: best.name,
      route: '/recommendation',
      metrics: { date: selectedDate, qty: safeQty, estNet: best.net, modalPrice: best.modalPrice },
    });
    setSaving(false);
    if (res.ok) {
      setSaveStatus({ type: 'success', text: `Ranked markets and saved comparison for ${best.name} to Firestore.` });
    } else if (res.reason === 'auth-required') {
      setSaveStatus({ type: 'auth', text: 'Markets ranked! Sign in with your email or phone number to save comparisons.' });
    } else {
      setSaveStatus({ type: 'error', text: res.message || 'Could not save comparison to Firestore.' });
    }
  };

  return (
    <AppShell>
      {/* Header */}
      <section className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-surface">Best Market Recommendation</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Enter your crop quantity and origin to rank regional mandis by estimated net take-home revenue after transport and mandi charges.
        </p>
      </section>

      {/* Input Form */}
      <section className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
        <form
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
          onSubmit={handleFindAndSave}
        >
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Crop</span>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Farmer&apos;s Location</span>
            <select
              value={originId}
              onChange={(e) => setOriginId(e.target.value)}
              className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              {ORIGINS.map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Available Quantity (qtl)</span>
            <input
              type="number"
              min="1"
              max="500"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="rounded border border-outline-variant bg-background px-3 py-2 font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Market Date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          <button
            type="submit"
            disabled={saving || !isOnline || !dateSnapshot.available}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">calculate</span>
            <span>{saving ? 'Saving...' : 'Find & Save Best Market'}</span>
          </button>
        </form>
      </section>

      <SaveStatusBanner status={saveStatus} />

      {!dateSnapshot.available || !best ? (
        <DateUnavailableCard
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          firestoreMatches={dateSnapshot.firestoreMatches}
          title={`No market rankings available for ${dateSnapshot.formattedDate}`}
        />
      ) : (
        <>
          {/* Highlighted Best Market + Transparent Profit Breakdown */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <article className="xl:col-span-7 bg-primary text-on-primary rounded-lg p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface text-primary font-label text-label-md">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">workspace_premium</span>
                #1 Best Market Choice
              </span>
              <StatusPill tone={best.statusTone}>{best.status} ({best.sdRatio})</StatusPill>
            </div>
            <h2 className="font-headline text-headline-lg text-on-primary">{best.name}</h2>
            <p className="font-body text-body-md text-primary-container">
              <strong>Why selected:</strong> Despite freight ({formatINR(best.transportPerQtl)}/qtl from {originObj.name}), {best.shortName}&apos;s strong modal price of {formatINR(best.modalPrice)}/qtl yields {formatINR(Math.max(0, advantage))} more net profit on {safeQty} qtl than selling locally at {localOriginMarket.shortName}.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-on-primary/20">
            <div>
              <span className="font-label text-label-sm text-primary-container">Expected Price</span>
              <p className="font-headline text-title-lg text-on-primary tabular-nums">{formatINR(best.modalPrice)}/qtl</p>
            </div>
            <div>
              <span className="font-label text-label-sm text-primary-container">Gross Revenue</span>
              <p className="font-headline text-title-lg text-on-primary tabular-nums">{formatINR(best.gross)}</p>
            </div>
            <div>
              <span className="font-label text-label-sm text-primary-container">Total Costs</span>
              <p className="font-headline text-title-lg text-on-primary tabular-nums">{formatINR(best.totalCosts)}</p>
            </div>
            <div>
              <span className="font-label text-label-sm text-primary-container">Est. Net Revenue</span>
              <p className="font-headline text-title-lg text-on-primary tabular-nums">{formatINR(best.net)}</p>
            </div>
          </div>
        </article>

        <article className="xl:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
          <header>
            <h2 className="font-headline text-title-lg text-on-surface">Transparent Profit Breakdown ({safeQty} qtl)</h2>
            <p className="font-body text-body-sm text-on-surface-variant">{best.shortName} vs {localOriginMarket.shortName} ({dateSnapshot.formattedDate})</p>
          </header>
          <div className="divide-y divide-outline-variant">
            <div className="py-2.5 flex items-center justify-between">
              <span className="font-body text-body-md text-on-surface">Gross Sale ({safeQty} qtl × {formatINR(best.modalPrice)})</span>
              <span className="font-mono text-mono-md text-on-surface font-semibold tabular-nums">{formatINR(best.gross)}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="font-body text-body-md text-on-surface-variant">Transport Freight ({formatINR(best.transportPerQtl)}/qtl • {best.distanceKm} km)</span>
              <span className="font-mono text-mono-md text-error tabular-nums">- {formatINR(best.transportTotal)}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="font-body text-body-md text-on-surface-variant">Loading, Unloading &amp; Weighing ({formatINR(best.loadingPerQtl)}/qtl)</span>
              <span className="font-mono text-mono-md text-error tabular-nums">- {formatINR(best.loadingTotal)}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="font-body text-body-md text-on-surface-variant">APMC Cess &amp; Grading ({formatINR(best.cessPerQtl)}/qtl)</span>
              <span className="font-mono text-mono-md text-error tabular-nums">- {formatINR(best.cessTotal)}</span>
            </div>
            <div className="pt-3 flex items-center justify-between">
              <span className="font-headline text-title-md text-primary">Estimated Net Take-Home</span>
              <span className="font-headline text-headline-md text-primary tabular-nums">{formatINR(best.net)}</span>
            </div>
          </div>
        </article>
      </section>

      {/* Ranked Markets Table */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-title-lg text-on-surface">All Regional Markets Ranked by Net Revenue</h2>
        <div className="bg-surface border border-outline-variant rounded-md overflow-x-auto scroll-touch shadow-sm">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Rank &amp; Market</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Exp. Price</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Transport/qtl</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Other Costs</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Gross Revenue</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Est. Net Revenue</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Supply Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {ranked.map((m, idx) => (
                <tr key={m.id} className={idx === 0 ? 'bg-primary-container/30' : 'hover:bg-surface-container-low'}>
                  <td className="px-4 py-3 font-semibold text-on-surface font-body text-body-md">{idx + 1}. {m.name}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{formatINR(m.modalPrice)}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{formatINR(m.transportPerQtl)}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{formatINR(m.otherCosts)}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{formatINR(m.gross)}</td>
                  <td className={`px-4 py-3 text-right tabular-nums font-mono text-mono-md font-semibold ${idx === 0 ? 'text-primary' : 'text-on-surface'}`}>
                    {formatINR(m.net)}
                  </td>
                  <td className="px-4 py-3"><StatusPill tone={m.statusTone}>{m.status}</StatusPill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
        </>
      )}
    </AppShell>
  );
}
