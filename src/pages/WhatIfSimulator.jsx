import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { StatusPill } from '../components/StatusPill';
import { formatINR } from '../data/agriData';

export function WhatIfSimulator() {
  const [arrivalsPct, setArrivalsPct] = useState(30);
  const [demandPct, setDemandPct] = useState(0);
  const [transportPct, setTransportPct] = useState(0);
  const [storagePct, setStoragePct] = useState(75);
  const [qty, setQty] = useState(40);

  const safeQty = Math.max(1, Number(qty) || 1);

  // Baseline Bengaluru vs Dharwad
  const baseBglPrice = 3120;
  const baseBglFreight = 180;
  const baseBglNet = safeQty * (baseBglPrice - baseBglFreight - 55);

  const simBglPrice = Math.max(1200, Math.round(baseBglPrice * (1 - arrivalsPct * 0.0056 + demandPct * 0.0068)));
  const simBglFreight = Math.round(baseBglFreight * (1 + transportPct * 0.01));
  const simBglNet = safeQty * (simBglPrice - simBglFreight - 55);

  const simDwdPrice = Math.max(1200, Math.round(2880 * (1 - arrivalsPct * 0.0038 + demandPct * 0.0045)));
  const simDwdFreight = Math.round(45 * (1 + transportPct * 0.01));
  const simDwdNet = safeQty * (simDwdPrice - simDwdFreight - 45);

  const switchToDharwad = simDwdNet > simBglNet;
  const bestSimNet = Math.max(simBglNet, simDwdNet);
  const revDiff = bestSimNet - baseBglNet;
  const priceChangePct = (((simBglPrice - baseBglPrice) / baseBglPrice) * 100).toFixed(1);

  const simRatio = Math.max(0.35, Number((0.62 * ((1 + arrivalsPct / 100) / Math.max(0.4, 1 + demandPct / 100))).toFixed(2)));
  const simCondition =
    simRatio < 0.85 ? `Shortage (${simRatio})` : simRatio > 1.15 ? `Surplus (${simRatio})` : `Balanced (${simRatio})`;

  const applyPreset = (a, d, t) => {
    setArrivalsPct(a);
    setDemandPct(d);
    setTransportPct(t);
  };

  return (
    <AppShell>
      {/* Header */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-headline-lg text-on-surface">What-If Market Simulator</h1>
            <StatusPill tone="accent">Interactive Scenario Engine</StatusPill>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            Test how arrival surges, demand shifts, and freight hikes reshape prices and best-market routing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => applyPreset(0, 0, 0)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">restart_alt</span>
          <span>Reset Baseline</span>
        </button>
      </section>

      {/* Preset Scenarios */}
      <section className="flex flex-wrap items-center gap-3">
        <span className="font-label text-label-md text-on-surface-variant">Quick Presets:</span>
        <button
          type="button"
          onClick={() => applyPreset(30, 0, 0)}
          className="px-3.5 py-2 rounded-full bg-surface border border-outline-variant hover:border-primary text-on-surface font-label text-label-md transition-colors duration-state-change"
        >
          +30% Crop Arrivals
        </button>
        <button
          type="button"
          onClick={() => applyPreset(0, 20, 0)}
          className="px-3.5 py-2 rounded-full bg-surface border border-outline-variant hover:border-primary text-on-surface font-label text-label-md transition-colors duration-state-change"
        >
          +20% Demand Shift
        </button>
        <button
          type="button"
          onClick={() => applyPreset(-25, 0, 0)}
          className="px-3.5 py-2 rounded-full bg-surface border border-outline-variant hover:border-primary text-on-surface font-label text-label-md transition-colors duration-state-change"
        >
          Reduced Supply (-25%)
        </button>
        <button
          type="button"
          onClick={() => applyPreset(0, 0, 35)}
          className="px-3.5 py-2 rounded-full bg-surface border border-outline-variant hover:border-primary text-on-surface font-label text-label-md transition-colors duration-state-change"
        >
          Increased Transport Cost (+35%)
        </button>
      </section>

      {/* Simulator Controls + Before/After Cards */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <article className="xl:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5">
          <h2 className="font-headline text-title-lg text-on-surface">Simulation Variables</h2>

          <label className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface">Crop Arrivals Change</span>
              <span className="font-mono text-mono-md text-primary font-semibold tabular-nums">
                {arrivalsPct > 0 ? `+${arrivalsPct}%` : `${arrivalsPct}%`}
              </span>
            </div>
            <input
              type="range"
              min="-50"
              max="50"
              value={arrivalsPct}
              onChange={(e) => setArrivalsPct(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </label>

          <label className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface">Market Demand Change</span>
              <span className="font-mono text-mono-md text-primary font-semibold tabular-nums">
                {demandPct > 0 ? `+${demandPct}%` : `${demandPct}%`}
              </span>
            </div>
            <input
              type="range"
              min="-40"
              max="40"
              value={demandPct}
              onChange={(e) => setDemandPct(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </label>

          <label className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface">Transport Cost Change</span>
              <span className="font-mono text-mono-md text-primary font-semibold tabular-nums">
                {transportPct > 0 ? `+${transportPct}%` : `${transportPct}%`}
              </span>
            </div>
            <input
              type="range"
              min="-20"
              max="60"
              value={transportPct}
              onChange={(e) => setTransportPct(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </label>

          <label className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface">Storage Capacity Utilization</span>
              <span className="font-mono text-mono-md text-primary font-semibold tabular-nums">{storagePct}%</span>
            </div>
            <input
              type="range"
              min="30"
              max="100"
              value={storagePct}
              onChange={(e) => setStoragePct(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Available Crop Quantity (qtl)</span>
            <input
              type="number"
              min="5"
              max="500"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="rounded border border-outline-variant bg-background px-3 py-2 font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>
        </article>

        <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <span className="font-label text-label-md text-on-surface-variant">Predicted Crop Price (Bengaluru)</span>
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="font-body text-body-sm text-outline">Baseline</span>
                <p className="font-headline text-headline-md text-on-surface-variant tabular-nums">₹3,120/qtl</p>
              </div>
              <span className="material-symbols-outlined text-outline" aria-hidden="true">arrow_forward</span>
              <div className="text-right">
                <span className="font-body text-body-sm text-on-accent-container">Simulated</span>
                <p className="font-headline text-headline-lg text-on-surface tabular-nums">{formatINR(simBglPrice)}/qtl</p>
              </div>
            </div>
            <StatusPill tone={Number(priceChangePct) >= 0 ? 'success' : 'warning'} className="self-start tabular-nums">
              {Number(priceChangePct) >= 0 ? `+${priceChangePct}%` : `${priceChangePct}%`} Price Change
            </StatusPill>
          </article>

          <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <span className="font-label text-label-md text-on-surface-variant">Market Supply Condition</span>
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="font-body text-body-sm text-outline">Baseline</span>
                <p className="font-headline text-headline-md text-on-surface-variant">Shortage (0.62)</p>
              </div>
              <span className="material-symbols-outlined text-outline" aria-hidden="true">arrow_forward</span>
              <div className="text-right">
                <span className="font-body text-body-sm text-on-accent-container">Simulated</span>
                <p className="font-headline text-headline-lg text-on-surface">{simCondition}</p>
              </div>
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">
              Storage pressure at {storagePct}% utilization
            </span>
          </article>

          <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
            <span className="font-label text-label-md text-on-surface-variant">Estimated Net Revenue ({safeQty} qtl)</span>
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="font-body text-body-sm text-outline">Baseline</span>
                <p className="font-headline text-headline-md text-on-surface-variant tabular-nums">{formatINR(baseBglNet)}</p>
              </div>
              <span className="material-symbols-outlined text-outline" aria-hidden="true">arrow_forward</span>
              <div className="text-right">
                <span className="font-body text-body-sm text-on-accent-container">Simulated</span>
                <p className="font-headline text-headline-lg text-on-surface tabular-nums">{formatINR(bestSimNet)}</p>
              </div>
            </div>
            <span className={`font-label text-label-md tabular-nums ${revDiff >= 0 ? 'text-success' : 'text-error'}`}>
              {revDiff >= 0 ? `+${formatINR(revDiff)}` : `-${formatINR(Math.abs(revDiff))}`} vs baseline
            </span>
          </article>

          <article className="bg-primary text-on-primary rounded-md p-6 shadow-sm flex flex-col justify-between gap-3">
            <span className="font-label text-label-md text-primary-container">Recommended Selling Market</span>
            <h3 className="font-headline text-headline-md text-on-primary">
              {switchToDharwad ? 'Dharwad APMC (Switch)' : 'Bengaluru Yeshwanthpur'}
            </h3>
            <p className="font-body text-body-sm text-primary-container">
              {switchToDharwad
                ? `Under these conditions, lower-freight Dharwad APMC yields ${formatINR(simDwdNet - simBglNet)} more net revenue than Bengaluru.`
                : `Bengaluru remains #1 with ${formatINR(simBglNet)} net revenue even after ${formatINR(simBglFreight)}/qtl freight.`}
            </p>
          </article>
        </div>
      </section>
    </AppShell>
  );
}
