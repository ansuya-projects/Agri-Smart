import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { DateUnavailableCard } from '../components/DateUnavailableCard';
import { PriceForecastChart } from '../components/PriceForecastChart';
import { SaveStatusBanner } from '../components/SaveStatusBanner';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { CROPS, formatINR } from '../data/agriData';
import { UI_TEXT } from '../data/translations';
import { rankMarketsListForLoad } from '../lib/dateData';
import { ACTIVITY_TYPES } from '../lib/userStore';

const ACTIVITY_META = {
  [ACTIVITY_TYPES.PREDICTION]: { label: 'Prediction', tone: 'accent', icon: 'trending_up' },
  [ACTIVITY_TYPES.COMPARISON]: { label: 'Comparison', tone: 'primary', icon: 'storefront' },
  [ACTIVITY_TYPES.SEARCH]: { label: 'Price Search', tone: 'neutral', icon: 'search' },
  [ACTIVITY_TYPES.REPORT]: { label: 'Saved Report', tone: 'success', icon: 'description' },
  [ACTIVITY_TYPES.PROFILE]: { label: 'Profile Update', tone: 'warning', icon: 'person' },
};

function formatActivityTime(ts) {
  if (!ts) return 'Just now';
  const date = typeof ts?.toDate === 'function' ? ts.toDate() : ts instanceof Date ? ts : new Date(ts);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function OverviewDashboard() {
  const {
    language,
    selectedCrop,
    setSelectedCrop,
    selectedRegion,
    setSelectedRegion,
    selectedDate,
    setSelectedDate,
    firebaseUser,
    userActivities,
    activitiesLoading,
    activitiesError,
    recordActivity,
    removeActivity,
    refreshActivities,
    dateSnapshot,
    isOnline,
  } = useApp();
  const t = UI_TEXT[language];
  const [activityFilter, setActivityFilter] = useState('all');
  const [savingSearch, setSavingSearch] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const crop = dateSnapshot.crop;
  const kpis = dateSnapshot.kpis;
  const allMarkets = dateSnapshot.markets;
  const visibleMarkets =
    selectedRegion === 'all' ? allMarkets : allMarkets.filter((m) => m.region === selectedRegion);
  const displayMarkets = visibleMarkets.length > 0 ? visibleMarkets : allMarkets;
  const maxMarketPrice = displayMarkets.length > 0 ? Math.max(...displayMarkets.map((m) => m.modalPrice)) : 1;

  const ranked = dateSnapshot.available ? rankMarketsListForLoad(displayMarkets, 'hubballi', 40) : [];
  const bestMarket = ranked[0] || null;
  const localMarket = ranked.find((m) => m.id === 'hubballi') || ranked[ranked.length - 1] || bestMarket;
  const spreadPerQtl = bestMarket && localMarket ? bestMarket.netPerQtl - localMarket.netPerQtl : 0;

  const sortedBySd = [...displayMarkets].sort((a, b) => a.sdRatio - b.sdRatio);
  const topShortageMarket = sortedBySd[0] || null;
  const topSurplusMarket = sortedBySd[sortedBySd.length - 1] || null;

  const barColors = ['bg-primary', 'bg-secondary', 'bg-accent', 'bg-warning', 'bg-emerald-brand', 'bg-primary', 'bg-accent', 'bg-outline'];

  const filteredActivities =
    activityFilter === 'all' ? userActivities : userActivities.filter((a) => a.type === activityFilter);

  const handleSaveSearch = async () => {
    if (!dateSnapshot.available || !bestMarket || !kpis) {
      setSaveStatus({ type: 'error', text: `No verified market records to save for ${dateSnapshot.formattedDate}.` });
      return;
    }
    setSavingSearch(true);
    setSaveStatus(null);
    const res = await recordActivity({
      type: ACTIVITY_TYPES.SEARCH,
      title: `Price Search: ${crop.name} (${dateSnapshot.shortDate})`,
      summary: `Avg ${formatINR(kpis.avgPrice)}/qtl • Top market ${bestMarket.name} (${formatINR(bestMarket.modalPrice)}/qtl) • Region: ${selectedRegion}`,
      cropId: crop.id,
      cropName: crop.name,
      marketName: bestMarket.name,
      route: '/dashboard',
      metrics: { avgPrice: kpis.avgPrice, topPrice: bestMarket.modalPrice, date: selectedDate },
    });
    setSavingSearch(false);
    if (res.ok) {
      setSaveStatus({ type: 'success', text: `Saved price search for ${crop.name} to your Firestore history.` });
    } else if (res.reason === 'auth-required') {
      setSaveStatus({ type: 'auth', text: 'Sign in with your email or phone number to save searches to your account.' });
    } else {
      setSaveStatus({ type: 'error', text: res.message || 'Could not save search to Firestore.' });
    }
  };

  const handleDeleteActivity = async (id) => {
    setDeletingId(id);
    try {
      await removeActivity(id);
    } catch {
      setSaveStatus({ type: 'error', text: 'Could not delete the saved item. Please try again.' });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AppShell>
      {/* Greeting & Global Filters */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">{t.greeting}</h1>
          <p className="font-body text-body-md text-on-surface-variant">{t.greetingSub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full xl:w-auto">
          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2 min-h-[44px] w-full sm:w-auto min-w-0">
            <span className="font-label text-label-md text-on-surface-variant shrink-0">Crop</span>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="border-0 bg-transparent p-0 pr-6 font-label text-label-lg text-on-surface focus:ring-0 w-full sm:w-auto min-w-0"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2 min-h-[44px] w-full sm:w-auto min-w-0">
            <span className="font-label text-label-md text-on-surface-variant shrink-0">Region</span>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="border-0 bg-transparent p-0 pr-6 font-label text-label-lg text-on-surface focus:ring-0 w-full sm:w-auto min-w-0"
            >
              <option value="all">All Karnataka (8 Cities)</option>
              <option value="north">North Karnataka (Hubballi, Dharwad, Belagavi, Kalaburagi)</option>
              <option value="central">Central (Bengaluru, Shivamogga)</option>
              <option value="south">South Karnataka (Mysuru)</option>
              <option value="coastal">Coastal Karnataka (Mangaluru)</option>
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

          <button
            type="button"
            onClick={handleSaveSearch}
            disabled={savingSearch || !isOnline}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] w-full sm:w-auto rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-md transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">bookmark_add</span>
            <span>{savingSearch ? 'Saving...' : 'Save Search'}</span>
          </button>
        </div>
      </section>

      <SaveStatusBanner status={saveStatus} />

      {!dateSnapshot.available || !kpis || !bestMarket ? (
        <DateUnavailableCard
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          firestoreMatches={dateSnapshot.firestoreMatches}
        />
      ) : (
        <>
          {/* 6 Summary KPI Cards */}
          <section aria-label="Key Market Metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">Markets Monitored ({dateSnapshot.shortDate})</span>
                <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">storefront</span>
              </header>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">{displayMarkets.length} / 48 APMCs</span>
                <span className={`font-label text-label-md tabular-nums ${isOnline ? 'text-success' : 'text-warning'}`}>
                  {isOnline ? dateSnapshot.formattedDate : 'Offline cache'}
                </span>
              </div>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">Average Crop Price ({crop.shortName})</span>
                <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">currency_rupee</span>
              </header>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatINR(kpis.avgPrice)}/qtl</span>
                <span className="font-label text-label-md text-success tabular-nums">{kpis.avgChangeLabel}</span>
              </div>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">Markets with Surplus</span>
                <span className="material-symbols-outlined text-warning text-[20px]" aria-hidden="true">inventory_2</span>
              </header>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">{kpis.surplusYards} Yards</span>
                <StatusPill tone="warning">Glut Risk</StatusPill>
              </div>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">Markets with Shortage</span>
                <span className="material-symbols-outlined text-error text-[20px]" aria-hidden="true">production_quantity_limits</span>
              </header>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">{kpis.shortageYards} Yards</span>
                <StatusPill tone="error">High Demand</StatusPill>
              </div>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">Predicted Price Change (7d)</span>
                <span className="material-symbols-outlined text-on-accent-container text-[20px]" aria-hidden="true">auto_awesome</span>
              </header>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {isOnline ? kpis.predictedChange7d : 'Paused'}
                </span>
                <StatusPill tone={isOnline && dateSnapshot.forecastAvailable ? 'accent' : 'warning'}>
                  {!isOnline ? 'Offline' : dateSnapshot.forecastAvailable ? 'AI Forecast' : 'CSV Only'}
                </StatusPill>
              </div>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">Potential Revenue Opportunity</span>
                <span className="material-symbols-outlined text-success text-[20px]" aria-hidden="true">savings</span>
              </header>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">{kpis.revenueOpportunity}</span>
                <span className="font-body text-body-sm text-on-surface-variant">{kpis.opportunityNote}</span>
              </div>
            </article>
          </section>

          {/* Prominent Selling Recommendation Card */}
          <section aria-label="Recommended Selling Market" className="bg-primary text-on-primary rounded-lg p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface text-primary font-label text-label-md">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">verified</span>
                  Recommended Market
                </span>
                <span className="font-label text-label-md text-primary-container">{dateSnapshot.sourceLabel}</span>
              </div>
              <h2 className="font-headline text-headline-md text-on-primary">
                Sell {crop.name} at {bestMarket.name}
              </h2>
              <p className="font-body text-body-md text-primary-container">
                {bestMarket.shortName} shows a {bestMarket.status.toLowerCase()} (S/D ratio {bestMarket.sdRatio}, modal price {formatINR(bestMarket.modalPrice)}/qtl on {dateSnapshot.formattedDate}). After {formatINR(bestMarket.transportPerQtl)}/qtl transport from Hubballi, your estimated net revenue is {formatINR(bestMarket.netPerQtl)}/qtl — {formatINR(Math.max(0, spreadPerQtl))}/qtl higher than local Hubballi sales.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/recommendation"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface text-primary hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change"
              >
                <span>Open Profit Breakdown</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
              </Link>
            </div>
          </section>

          {/* Charts Row */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            <article className="xl:col-span-7 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
              <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-title-lg text-on-surface">
                    Historical vs Predicted Price ({crop.shortName} • {dateSnapshot.shortDate})
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Observed APMC prices through {dateSnapshot.formattedDate} (solid) vs 7-day forecast (dashed)
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface">
                    <span className="w-3 h-0.5 bg-primary inline-block" />
                    Observed
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-accent-container">
                    <span className="w-3 h-0.5 border-b-2 border-dashed border-accent inline-block" />
                    Forecast (Simulated)
                  </span>
                </div>
              </header>

              {!isOnline ? (
                <div className="p-5 rounded-md bg-surface-container-low border border-outline-variant flex flex-col items-start gap-2 my-auto">
                  <div className="flex items-center gap-2 text-warning">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">cloud_off</span>
                    <span className="font-label text-label-lg text-on-surface">Live Forecast Paused Offline</span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Cached prediction curves are hidden while offline so outdated values are not mistaken for current mandi forecasts. Reconnect to view live 7-day projections.
                  </p>
                </div>
              ) : !dateSnapshot.forecastAvailable ? (
                <div className="p-5 rounded-md bg-surface-container-low border border-outline-variant flex flex-col items-start gap-2 my-auto">
                  <span className="font-label text-label-lg text-on-surface">Forecast Unavailable for CSV-Only Date</span>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Observed CSV price recorded for {dateSnapshot.formattedDate}: {formatINR(kpis.avgPrice)}/qtl. Multi-day prediction intervals require a recorded time-series anchor.
                  </p>
                </div>
              ) : (
                <PriceForecastChart
                  observed={dateSnapshot.observedSeries}
                  forecast={dateSnapshot.forecastByHorizon[7]}
                  width={640}
                  height={240}
                  splitLabel={dateSnapshot.splitLabel}
                />
              )}
            </article>

            <article className="xl:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
              <header className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-title-lg text-on-surface">Regional Market Price Comparison</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Modal price per quintal ({dateSnapshot.formattedDate})
                  </p>
                </div>
                <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">bar_chart</span>
              </header>
              <div className="flex flex-col gap-4 my-auto">
                {[...displayMarkets]
                  .sort((a, b) => b.modalPrice - a.modalPrice)
                  .map((m, idx) => {
                    const pct = Math.max(35, Math.round((m.modalPrice / maxMarketPrice) * 94));
                    return (
                      <div key={m.id} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-label text-label-lg text-on-surface">{m.name}</span>
                          <span className="font-mono text-mono-md text-on-surface tabular-nums font-semibold">{formatINR(m.modalPrice)}/qtl</span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-surface-container-low overflow-hidden">
                          <div className={`h-full ${barColors[idx % barColors.length]} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </article>
          </section>

          {/* Bottom Grid */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <article className="lg:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-title-lg text-on-surface">Market Imbalance Alerts ({dateSnapshot.shortDate})</h2>
                <Link to="/supply-demand" className="font-label text-label-md text-primary hover:underline">View all</Link>
              </header>
              <div className="flex flex-col gap-3">
                {topShortageMarket && (
                  <div role="alert" className="p-3.5 rounded-md bg-error-container text-on-error-container flex items-start gap-3">
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-label text-label-lg">
                        {topShortageMarket.shortName} Tight Supply (Ratio {topShortageMarket.sdRatio.toFixed(2)})
                      </span>
                      <span className="font-body text-body-sm">
                        Arrivals {topShortageMarket.arrivals.toLocaleString('en-IN')} qtl vs {topShortageMarket.demand.toLocaleString('en-IN')} qtl demand on {dateSnapshot.formattedDate}.
                      </span>
                    </div>
                  </div>
                )}
                {topSurplusMarket && (
                  <div role="alert" className="p-3.5 rounded-md bg-warning-container text-on-warning-container flex items-start gap-3">
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">warning</span>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-label text-label-lg">
                        {topSurplusMarket.shortName} Highest Supply (Ratio {topSurplusMarket.sdRatio.toFixed(2)})
                      </span>
                      <span className="font-body text-body-sm">
                        Cold storage at {topSurplusMarket.storagePct}% capacity; wastage risk {topSurplusMarket.wastageRisk} qtl.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </article>

            <article className="lg:col-span-4 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-title-lg text-on-surface">Place Price Snapshot</h2>
                <span className="font-label text-label-md text-on-surface-variant">{dateSnapshot.shortDate}</span>
              </header>
              <div className="divide-y divide-outline-variant">
                {[...displayMarkets]
                  .sort((a, b) => b.modalPrice - a.modalPrice)
                  .slice(0, 3)
                  .map((m) => (
                    <div key={m.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-label text-label-lg text-on-surface">{m.name}</p>
                        <p className="font-body text-body-sm text-on-surface-variant">{crop.name}</p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="font-mono text-mono-md text-on-surface font-semibold">{formatINR(m.modalPrice)}</p>
                        <p className={`font-label text-label-sm ${m.change24h >= 0 ? 'text-success' : 'text-error'}`}>
                          {m.change24h >= 0 ? `+${m.change24h}%` : `${m.change24h}%`}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </article>

            <article className="lg:col-span-3 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-title-lg text-on-surface">Weather Summary</h2>
                <StatusPill tone="neutral">Simulated</StatusPill>
              </header>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-warning text-[36px]" aria-hidden="true">partly_cloudy_day</span>
                <div>
                  <p className="font-headline text-headline-lg text-on-surface tabular-nums">27°C</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Dharwad Belt • Light showers</p>
                </div>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">
                14mm rainfall expected in 48h may slow harvest arrivals, supporting firm {crop.shortName.toLowerCase()} prices after {dateSnapshot.shortDate}.
              </p>
              <Link to="/weather" className="font-label text-label-md text-primary hover:underline">
                Open Weather Intelligence →
              </Link>
            </article>
          </section>
        </>
      )}

      {/* Saved Predictions & Activity History */}
      <section aria-label="Saved Predictions and Activity History" className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">Saved Predictions &amp; Activity History</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Private Cloud Firestore records synced to your authenticated AgriSmart account.
            </p>
          </div>
          {firebaseUser && (
            <button
              type="button"
              onClick={refreshActivities}
              disabled={activitiesLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface hover:bg-surface-container-low font-label text-label-md text-on-surface disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
              <span>{activitiesLoading ? 'Syncing...' : 'Refresh'}</span>
            </button>
          )}
        </header>

        {!firebaseUser ? (
          <div className="p-4 rounded-md bg-surface-container-low border border-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">lock</span>
              <span className="font-body text-body-md text-on-surface-variant">
                Sign in with your email or phone number to save and view your private predictions, searches, and reports.
              </span>
            </div>
            <Link
              to="/signin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md"
            >
              <span>Sign In</span>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'all', label: 'All' },
                { key: ACTIVITY_TYPES.PREDICTION, label: 'Predictions' },
                { key: ACTIVITY_TYPES.COMPARISON, label: 'Comparisons' },
                { key: ACTIVITY_TYPES.SEARCH, label: 'Searches' },
                { key: ACTIVITY_TYPES.REPORT, label: 'Reports' },
                { key: ACTIVITY_TYPES.PROFILE, label: 'Profile' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActivityFilter(tab.key)}
                  className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change ${
                    activityFilter === tab.key
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activitiesError && (
              <div role="alert" className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
                {activitiesError}
              </div>
            )}

            {activitiesLoading ? (
              <p className="font-body text-body-md text-on-surface-variant py-4">Loading your saved Cloud Firestore history...</p>
            ) : filteredActivities.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-variant py-4">
                No saved activities in this category yet. Use Save Search, Save Prediction, Save Comparison, or Save Report across AgriSmart to record your work.
              </p>
            ) : (
              <div className="divide-y divide-outline-variant">
                {filteredActivities.map((item) => {
                  const meta = ACTIVITY_META[item.type] || { label: 'Activity', tone: 'neutral', icon: 'bookmark' };
                  return (
                    <div key={item.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="w-9 h-9 rounded bg-surface-container-low text-primary flex items-center justify-center shrink-0 mt-0.5">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{meta.icon}</span>
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-label text-label-lg text-on-surface">{item.title}</span>
                            <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                          </div>
                          {item.summary && (
                            <p className="font-body text-body-sm text-on-surface-variant">{item.summary}</p>
                          )}
                          <span className="font-mono text-mono-md text-outline">
                            {formatActivityTime(item.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        {item.route && (
                          <Link
                            to={item.route}
                            onClick={() => {
                              if (item.cropId) setSelectedCrop(item.cropId);
                            }}
                            className="px-3 py-1.5 rounded border border-outline-variant hover:border-primary font-label text-label-sm text-primary"
                          >
                            Open
                          </Link>
                        )}
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => handleDeleteActivity(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="p-1.5 rounded text-outline hover:text-error hover:bg-error-container/40 disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </AppShell>
  );
}
