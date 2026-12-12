import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { DateUnavailableCard } from '../components/DateUnavailableCard';
import { PriceForecastChart } from '../components/PriceForecastChart';
import { SaveStatusBanner } from '../components/SaveStatusBanner';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { CROPS, MODEL_ACCURACY, formatINR } from '../data/agriData';
import { ACTIVITY_TYPES } from '../lib/userStore';

export function CropPricePrediction() {
  const { selectedCrop, setSelectedCrop, selectedDate, setSelectedDate, dateSnapshot, recordActivity, isOnline } = useApp();
  const [marketId, setMarketId] = useState('bengaluru');
  const [horizon, setHorizon] = useState(7);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const crop = dateSnapshot.crop;
  const summary = dateSnapshot.summary;
  const marketsList = dateSnapshot.markets;
  const activeMarket = marketsList.find((m) => m.id === marketId) || marketsList[0] || null;
  const forecastRaw =
    dateSnapshot.forecastByHorizon?.[horizon] || dateSnapshot.forecastByHorizon?.[7] || [];

  const hasPredictionData =
    dateSnapshot.available &&
    dateSnapshot.forecastAvailable &&
    activeMarket &&
    dateSnapshot.observedSeries.length > 0 &&
    forecastRaw.length > 0;

  // Scale series relative to selected market vs reference yard on selectedDate
  const baseRef = marketsList[0]?.modalPrice || 1;
  const scale = activeMarket ? activeMarket.modalPrice / Math.max(1, baseRef) : 1;
  const observedScaled = dateSnapshot.observedSeries.map((pt) => ({
    ...pt,
    price: Math.round(pt.price * scale),
  }));
  const forecastScaled = forecastRaw.map((pt) => ({
    ...pt,
    price: Math.round(pt.price * scale),
    low: Math.round(pt.low * scale),
    high: Math.round(pt.high * scale),
  }));

  const latest = observedScaled[observedScaled.length - 1]?.price || 0;
  const targetPt = forecastScaled[forecastScaled.length - 1] || { price: 0, low: 0, high: 0 };
  const deltaPct = latest > 0 ? (((targetPt.price - latest) / latest) * 100).toFixed(1) : '0.0';

  const handleSavePrediction = async () => {
    if (!hasPredictionData || !activeMarket) {
      setSaveStatus({ type: 'error', text: `No forecast available to save for ${dateSnapshot.formattedDate}.` });
      return;
    }
    setSaving(true);
    setSaveStatus(null);
    const res = await recordActivity({
      type: ACTIVITY_TYPES.PREDICTION,
      title: `${crop.name} • ${horizon}d Forecast (${activeMarket.shortName}, ${dateSnapshot.shortDate})`,
      summary: `As of ${dateSnapshot.formattedDate}: ${formatINR(latest)}/qtl → Forecast ${formatINR(targetPt.price)}/qtl (${Number(deltaPct) >= 0 ? '+' : ''}${deltaPct}%, range ${formatINR(targetPt.low)}–${formatINR(targetPt.high)})`,
      cropId: crop.id,
      cropName: crop.name,
      marketName: activeMarket.name,
      route: '/predictions',
      metrics: {
        date: selectedDate,
        horizon,
        latestPrice: latest,
        forecastPrice: targetPt.price,
        deltaPct: Number(deltaPct),
      },
    });
    setSaving(false);
    if (res.ok) {
      setSaveStatus({ type: 'success', text: `Saved ${horizon}-day ${crop.name} prediction to your Firestore dashboard.` });
    } else if (res.reason === 'auth-required') {
      setSaveStatus({ type: 'auth', text: 'Sign in with your email or phone number to save predictions to Firestore.' });
    } else {
      setSaveStatus({ type: 'error', text: res.message || 'Could not save prediction to Firestore.' });
    }
  };

  return (
    <AppShell>
      {/* Header & Controls */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-headline-lg text-on-surface">Crop Price Prediction</h1>
            <StatusPill tone="accent">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">science</span>
              Simulated AI Forecast
            </StatusPill>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            Compare observed mandi prices against multi-model forecasts and 95% confidence intervals.
          </p>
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
            <span className="font-label text-label-md text-on-surface-variant shrink-0">Market</span>
            <select
              value={activeMarket?.id || marketId}
              onChange={(e) => setMarketId(e.target.value)}
              disabled={!marketsList.length}
              className="border-0 bg-transparent p-0 pr-6 font-label text-label-lg text-on-surface focus:ring-0 w-full sm:w-auto min-w-0"
            >
              {(marketsList.length ? marketsList : [{ id: 'bengaluru', name: 'Bengaluru (Yeshwanthpur)' }]).map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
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

          <div className="inline-flex rounded bg-surface border border-outline-variant p-1 w-full sm:w-auto justify-between sm:justify-start" role="group" aria-label="Forecast horizon">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setHorizon(d)}
                className={`flex-1 sm:flex-none px-3 py-1.5 min-h-[38px] rounded font-label text-label-md transition-colors duration-state-change ${
                  horizon === d
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {d} Days
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSavePrediction}
            disabled={saving || !isOnline || !hasPredictionData}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] w-full sm:w-auto rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-md transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">bookmark_add</span>
            <span>{saving ? 'Saving...' : 'Save Prediction'}</span>
          </button>
        </div>
      </section>

      <SaveStatusBanner status={saveStatus} />

      {/* Forecast Disclaimer Banner */}
      <div role="alert" className="flex items-start gap-3 p-4 rounded-md bg-accent-container text-on-accent-container border border-outline-variant">
        <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">info</span>
        <span className="font-body text-body-md">
          Observed historical prices (solid forest green) are verified Agmarknet / APMC records. Dashed teal curves and shaded bands represent simulated AI model predictions, not guaranteed mandi rates.
        </span>
      </div>

      {!isOnline ? (
        <section className="bg-surface border border-warning/40 rounded-md p-6 shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2.5 text-warning">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">wifi_off</span>
            <h2 className="font-headline text-title-lg text-on-surface">
              Current Price Predictions Require an Internet Connection
            </h2>
          </div>
          <p className="font-body text-body-md text-on-surface-variant max-w-2xl">
            Live forecast prices, confidence ranges, and model projections for {crop.name} ({dateSnapshot.formattedDate}) are paused while offline so stale figures are never displayed as current market forecasts.
          </p>
          <div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
              <span>Retry Connection</span>
            </button>
          </div>
        </section>
      ) : !hasPredictionData ? (
        <DateUnavailableCard
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          firestoreMatches={dateSnapshot.firestoreMatches}
          title={`No prediction data available for ${dateSnapshot.formattedDate}`}
          description={
            dateSnapshot.available && !dateSnapshot.forecastAvailable
              ? `CSV price records were imported for ${dateSnapshot.formattedDate}, but multi-day forecast curves require a verified time-series snapshot. Select one of the recorded dates below to view historical predictions.`
              : undefined
          }
        />
      ) : (
        <>
          {/* Summary Forecast KPIs */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Observed Price ({dateSnapshot.shortDate})</span>
              <span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatINR(latest)}/qtl</span>
              <span className="font-body text-body-sm text-on-surface-variant">Recorded {dateSnapshot.formattedDate}</span>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface-variant">
                Forecasted Price ({horizon}d → {targetPt.label})
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-headline-lg text-on-accent-container tabular-nums">{formatINR(targetPt.price)}/qtl</span>
                <span className={`font-label text-label-md tabular-nums ${Number(deltaPct) >= 0 ? 'text-success' : 'text-error'}`}>
                  {Number(deltaPct) >= 0 ? `+${deltaPct}%` : `${deltaPct}%`}
                </span>
              </div>
              <span className="font-body text-body-sm text-on-surface-variant">Anchored to {dateSnapshot.formattedDate}</span>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Expected Min – Max Range</span>
              <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                {formatINR(targetPt.low)} – {formatINR(targetPt.high)}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">95% prediction interval</span>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Price Trend Signal</span>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-success text-[24px]" aria-hidden="true">trending_up</span>
                <span className="font-headline text-headline-md text-success">
                  {Number(deltaPct) >= 5 ? 'Upward Firm' : Number(deltaPct) >= 0 ? 'Moderate Gain' : 'Softening'}
                </span>
              </div>
              <span className="font-body text-body-sm text-on-surface-variant">Market S/D ratio: {activeMarket.sdRatio}</span>
            </article>
          </section>

          {/* Main Forecast Chart + Explanation */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            <article className="xl:col-span-8 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
              <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-title-lg text-on-surface">
                    Observed History &amp; Prediction Interval ({dateSnapshot.formattedDate})
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">{activeMarket.name} • {crop.name}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface">
                    <span className="w-3 h-0.5 bg-primary inline-block" />
                    Observed Historical
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-accent-container">
                    <span className="w-3 h-0.5 border-b-2 border-dashed border-accent inline-block" />
                    Model Forecast
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-accent-container">
                    <span className="w-3 h-3 rounded-sm bg-accent-container inline-block" />
                    95% Uncertainty
                  </span>
                </div>
              </header>

              <PriceForecastChart
                observed={observedScaled}
                forecast={forecastScaled}
                splitLabel={dateSnapshot.splitLabel}
              />
            </article>

        <article className="xl:col-span-4 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-on-surface">Forecast Explanation</h2>
              <span className="material-symbols-outlined text-accent text-[20px]" aria-hidden="true">psychology</span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Key drivers behind the projected {formatINR(targetPt.price - latest)}/qtl shift over the next {horizon} days:
            </p>
            <ul className="flex flex-col gap-2.5">
              {summary.drivers.map((d, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    className={`material-symbols-outlined text-[18px] mt-0.5 shrink-0 ${
                      d.tone === 'error'
                        ? 'text-error'
                        : d.tone === 'warning'
                        ? 'text-warning'
                        : 'text-success'
                    }`}
                    aria-hidden="true"
                  >
                    {d.icon}
                  </span>
                  <span className="font-body text-body-sm text-on-surface">
                    <strong>{d.title}:</strong> {d.body}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
            <span className="font-label text-label-md text-on-surface">Best-Performing Model: XGBoost v2.4</span>
            <p className="font-body text-body-sm text-on-surface-variant">34.2% lower error than Moving Average baseline.</p>
          </div>
        </article>
      </section>

      {/* Model Comparison Table */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg text-on-surface">Model Accuracy Comparison (Backtested 90 Days)</h2>
          <span className="font-body text-body-sm text-on-surface-variant">Lower MAE &amp; RMSE indicate higher forecast precision</span>
        </div>

        <div className="bg-surface border border-outline-variant rounded-md overflow-x-auto scroll-touch shadow-sm">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Forecasting Model</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">MAE (₹/qtl)</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">RMSE (₹/qtl)</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">vs Baseline Error</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {MODEL_ACCURACY.map((row) => (
                <tr key={row.name} className={row.highlight ? 'bg-primary-container/30' : 'hover:bg-surface-container-low'}>
                  <td className={`px-4 py-3 text-on-surface font-body text-body-md ${row.highlight ? 'font-semibold' : ''}`}>{row.name}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md text-on-surface">{row.mae}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md text-on-surface">{row.rmse}</td>
                  <td className={`px-4 py-3 text-right tabular-nums font-label text-label-md ${row.highlight || row.diff.startsWith('-') ? 'text-success' : 'text-on-surface-variant'}`}>{row.diff}</td>
                  <td className="px-4 py-3">
                    {row.highlight ? (
                      <StatusPill tone="success">{row.status}</StatusPill>
                    ) : (
                      <span className="font-body text-body-sm text-on-surface-variant">{row.status}</span>
                    )}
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
