import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { DateUnavailableCard } from '../components/DateUnavailableCard';
import { SaveStatusBanner } from '../components/SaveStatusBanner';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { CROPS, CROP_CATEGORIES, ORIGINS, formatINR } from '../data/agriData';
import { ACTIVITY_TYPES } from '../lib/userStore';

export function MarketIntelligence() {
  const { selectedCrop, setSelectedCrop, selectedDate, setSelectedDate, dateSnapshot, recordActivity, isOnline } = useApp();
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('all');
  const [originId, setOriginId] = useState('hubballi');
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const crop = dateSnapshot.crop;
  const markets =
    regionFilter === 'all'
      ? dateSnapshot.markets
      : dateSnapshot.markets.filter((m) => m.region === regionFilter);
  const originObj = ORIGINS.find((o) => o.id === originId) || ORIGINS[0];

  const visibleCategories =
    categoryFilter === 'All' ? CROP_CATEGORIES : CROP_CATEGORIES.filter((cat) => cat === categoryFilter);

  const handleCategoryChange = (nextCategory) => {
    setCategoryFilter(nextCategory);
    if (nextCategory !== 'All') {
      const firstInCategory = CROPS.find((c) => c.category === nextCategory);
      if (firstInCategory && crop.category !== nextCategory) {
        setSelectedCrop(firstInCategory.id);
      }
    }
  };

  const cards = markets.map((m) => {
    const transport = m.transportByOrigin?.[originId] ?? m.transportByOrigin?.hubballi ?? 100;
    const net40 = 40 * (m.modalPrice - transport - m.loadingPerQtl - m.cessPerQtl);
    return { ...m, transport, net40 };
  });
  const bestNet = cards.length ? Math.max(...cards.map((c) => c.net40)) : 0;
  const bestCard = cards.find((c) => c.net40 === bestNet) || cards[0] || null;

  const handleSaveComparison = async () => {
    if (!dateSnapshot.available || !bestCard) {
      setSaveStatus({ type: 'error', text: `No market comparison data available for ${dateSnapshot.formattedDate}.` });
      return;
    }
    setSaving(true);
    setSaveStatus(null);
    const res = await recordActivity({
      type: ACTIVITY_TYPES.COMPARISON,
      title: `Market Comparison: ${crop.name} (${dateSnapshot.shortDate})`,
      summary: `Date ${dateSnapshot.formattedDate} • Top yard: ${bestCard.name} (${formatINR(bestCard.modalPrice)}/qtl, Est. Net ${formatINR(bestCard.net40)} for 40 qtl)`,
      cropId: crop.id,
      cropName: crop.name,
      marketName: bestCard.name,
      route: '/markets',
      metrics: { date: selectedDate, modalPrice: bestCard.modalPrice, estNet40: bestCard.net40 },
    });
    setSaving(false);
    if (res.ok) {
      setSaveStatus({ type: 'success', text: `Saved ${crop.name} market comparison to your Firestore history.` });
    } else if (res.reason === 'auth-required') {
      setSaveStatus({ type: 'auth', text: 'Sign in with your email or phone number to save market comparisons.' });
    } else {
      setSaveStatus({ type: 'error', text: res.message || 'Could not save market comparison.' });
    }
  };

  return (
    <AppShell>
      {/* Header & Crop Filter */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-headline-lg text-on-surface">Market Intelligence</h1>
            <StatusPill tone="primary">{crop.category}</StatusPill>
            <StatusPill tone={dateSnapshot.available ? 'accent' : 'warning'}>{dateSnapshot.formattedDate}</StatusPill>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            Side-by-side comparison of {cards.length} regional APMC cities from {originObj.name} for a 40 qtl {crop.name} load ({dateSnapshot.available ? dateSnapshot.sourceLabel : `No records for ${dateSnapshot.formattedDate}`}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full xl:w-auto">
          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2 min-h-[44px] w-full sm:w-auto min-w-0">
            <span className="font-label text-label-md text-on-surface-variant shrink-0">Region</span>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="border-0 bg-transparent p-0 pr-6 font-label text-label-lg text-on-surface focus:ring-0 w-full sm:w-auto min-w-0"
            >
              <option value="all">All Cities ({dateSnapshot.markets.length})</option>
              <option value="north">North Karnataka</option>
              <option value="central">Central Karnataka</option>
              <option value="south">South Karnataka</option>
              <option value="coastal">Coastal Karnataka</option>
            </select>
          </label>

          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2 min-h-[44px] w-full sm:w-auto min-w-0">
            <span className="font-label text-label-md text-on-surface-variant shrink-0">Origin</span>
            <select
              value={originId}
              onChange={(e) => setOriginId(e.target.value)}
              className="border-0 bg-transparent p-0 pr-6 font-label text-label-lg text-on-surface focus:ring-0 w-full sm:w-auto min-w-0"
            >
              {ORIGINS.map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2 min-h-[44px] w-full sm:w-auto min-w-0">
            <span className="font-label text-label-md text-on-surface-variant shrink-0">Category</span>
            <select
              value={categoryFilter}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="border-0 bg-transparent p-0 pr-6 font-label text-label-lg text-on-surface focus:ring-0 w-full sm:w-auto min-w-0"
            >
              <option value="All">All Varieties ({CROPS.length})</option>
              {CROP_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2 min-h-[44px] w-full sm:w-auto min-w-0">
            <span className="font-label text-label-md text-on-surface-variant shrink-0">Crop</span>
            <select
              value={crop.id}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="border-0 bg-transparent p-0 pr-6 font-label text-label-lg text-on-surface focus:ring-0 w-full sm:w-auto min-w-0"
            >
              {visibleCategories.map((cat) => (
                <optgroup key={cat} label={cat}>
                  {CROPS.filter((c) => c.category === cat).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2 min-h-[44px] w-full sm:w-auto min-w-0">
            <span className="font-label text-label-md text-on-surface-variant shrink-0">Date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border-0 bg-transparent p-0 font-mono text-mono-md text-on-surface focus:ring-0 w-full sm:w-auto min-w-0"
            />
          </label>

          <div className="flex items-center gap-2 px-3 py-2 min-h-[44px] rounded bg-surface border border-outline-variant w-full sm:w-auto justify-between sm:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-success inline-block" />
              <span className="font-label text-label-sm text-on-surface-variant">Balanced</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-warning inline-block" />
              <span className="font-label text-label-sm text-on-surface-variant">Warning</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-error inline-block" />
              <span className="font-label text-label-sm text-on-surface-variant">Critical</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleSaveComparison}
            disabled={saving || !isOnline || !dateSnapshot.available}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] w-full sm:w-auto rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-md transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">bookmark_add</span>
            <span>{saving ? 'Saving...' : 'Save Comparison'}</span>
          </button>
        </div>
      </section>

      <SaveStatusBanner status={saveStatus} />

      {!dateSnapshot.available ? (
        <DateUnavailableCard
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          firestoreMatches={dateSnapshot.firestoreMatches}
          title={`No market intelligence records found for ${dateSnapshot.formattedDate}`}
        />
      ) : (
        <>
          {/* 4 Market Cards */}
      <section aria-label="Regional Market Cards" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
        {cards.map((m) => {
          const isBest = m.net40 === bestNet;
          return (
            <article
              key={m.id}
              className={`bg-surface border ${isBest ? 'border-primary ring-1 ring-primary/20' : m.statusTone === 'error' ? 'border-error' : 'border-outline-variant'} rounded-md p-5 shadow-sm flex flex-col justify-between gap-4`}
            >
              <header className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-headline text-title-lg text-on-surface">{m.shortName}</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">{m.yard}</p>
                </div>
                <StatusPill tone={m.statusTone}>{m.status}</StatusPill>
              </header>

              <div className="flex items-baseline justify-between border-y border-outline-variant py-3">
                <span className="font-body text-body-sm text-on-surface-variant">Modal Price</span>
                <span className={`font-headline text-headline-md tabular-nums ${isBest ? 'text-primary' : 'text-on-surface'}`}>
                  {formatINR(m.modalPrice)}/qtl
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-y-2.5 gap-x-3">
                <div>
                  <dt className="font-label text-label-sm text-on-surface-variant">Arrivals</dt>
                  <dd className="font-mono text-mono-md text-on-surface tabular-nums">{m.arrivals.toLocaleString('en-IN')} qtl</dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-on-surface-variant">Est. Demand</dt>
                  <dd className="font-mono text-mono-md text-on-surface tabular-nums">{m.demand.toLocaleString('en-IN')} qtl</dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-on-surface-variant">Storage Cap.</dt>
                  <dd className={`font-mono text-mono-md tabular-nums ${m.storagePct >= 85 ? 'text-error' : 'text-on-surface'}`}>
                    {m.storagePct}% ({m.storageCap.toLocaleString('en-IN')} qtl)
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-on-surface-variant">Transport Cost</dt>
                  <dd className="font-mono text-mono-md text-on-surface tabular-nums">{formatINR(m.transport)}/qtl</dd>
                </div>
              </dl>

              <footer className="pt-3 border-t border-outline-variant flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface-variant">Est. Net (40 qtl)</span>
                <span className={`font-headline text-title-lg tabular-nums ${isBest ? 'text-primary' : m.statusTone === 'success' ? 'text-success' : 'text-on-surface'}`}>
                  {formatINR(m.net40)}
                </span>
              </footer>
            </article>
          );
        })}
      </section>

      {/* Full Comparison Table */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg text-on-surface">Detailed Market Comparison Table</h2>
          <Link to="/recommendation" className="font-label text-label-md text-primary hover:underline">
            Calculate Custom Load Profit →
          </Link>
        </div>

        <div className="bg-surface border border-outline-variant rounded-md overflow-x-auto scroll-touch shadow-sm">
          <table className="w-full min-w-[700px] text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Market</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Modal Price</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Arrivals</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Est. Demand</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Storage Capacity</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Status</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Transport</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Est. Net Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {[...cards]
                .sort((a, b) => b.net40 - a.net40)
                .map((m) => (
                  <tr key={m.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3 text-on-surface font-body text-body-md font-semibold">{m.name}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md text-on-surface">{formatINR(m.modalPrice)}/qtl</td>
                    <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md text-on-surface">{m.arrivals.toLocaleString('en-IN')} qtl</td>
                    <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md text-on-surface">{m.demand.toLocaleString('en-IN')} qtl</td>
                    <td className={`px-4 py-3 text-right tabular-nums font-mono text-mono-md ${m.storagePct >= 85 ? 'text-error' : 'text-on-surface'}`}>
                      {m.storagePct}% ({m.storageCap.toLocaleString('en-IN')} qtl)
                    </td>
                    <td className="px-4 py-3"><StatusPill tone={m.statusTone}>{m.status}</StatusPill></td>
                    <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md text-on-surface">{formatINR(m.transport)}/qtl</td>
                    <td className={`px-4 py-3 text-right tabular-nums font-mono text-mono-md ${m.net40 === bestNet ? 'text-primary font-semibold' : 'text-on-surface'}`}>
                      {formatINR(m.net40)}
                    </td>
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
