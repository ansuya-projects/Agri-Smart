import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { DateUnavailableCard } from '../components/DateUnavailableCard';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { CROPS } from '../data/agriData';

export function SupplyDemandAnalysis() {
  const { selectedCrop, setSelectedCrop, selectedDate, setSelectedDate, dateSnapshot } = useApp();
  const markets = dateSnapshot.markets;
  const maxVal = markets.length ? Math.max(...markets.flatMap((m) => [m.arrivals, m.demand]), 3500) : 3500;
  const topScale = Math.ceil(maxVal / 500) * 500;

  const sortedByImbalance = [...markets].sort((a, b) => (b.arrivals - b.demand) - (a.arrivals - a.demand));
  const topSurplus = sortedByImbalance[0] || null;
  const topDeficit = sortedByImbalance[sortedByImbalance.length - 1] || null;

  return (
    <AppShell>
      {/* Header & Controls */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Supply &amp; Demand Analysis</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Monitor APMC arrival surges, cold-storage pressure, and price-crash or shortage risks across Karnataka ({dateSnapshot.formattedDate}).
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
            <span className="font-label text-label-md text-on-surface-variant shrink-0">Date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border-0 bg-transparent p-0 font-mono text-mono-md text-on-surface focus:ring-0 w-full sm:w-auto min-w-0"
            />
          </label>
          <Link
            to="/redistribution"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] w-full sm:w-auto rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>
            <span>Plan Redistribution</span>
          </Link>
        </div>
      </section>

      {!dateSnapshot.available || !topSurplus || !topDeficit ? (
        <DateUnavailableCard
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          firestoreMatches={dateSnapshot.firestoreMatches}
          title={`No supply & demand records found for ${dateSnapshot.formattedDate}`}
        />
      ) : (
        <>
          {/* Price-Crash Risk & Deficit Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div role="alert" className="p-4 rounded-md bg-error-container text-on-error-container flex items-start gap-3">
          <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">report</span>
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-lg">Price-Crash &amp; Wastage Alert: {topSurplus.name}</span>
            <span className="font-body text-body-sm">
              <strong>Reason:</strong> Arrivals ({topSurplus.arrivals.toLocaleString('en-IN')} qtl) exceed estimated demand ({topSurplus.demand.toLocaleString('en-IN')} qtl) with S/D ratio {topSurplus.sdRatio}, and cold storage is at {topSurplus.storagePct}% capacity. Potential post-harvest spoilage: {topSurplus.wastageRisk} qtl within 72h.
            </span>
          </div>
        </div>

        <div role="alert" className="p-4 rounded-md bg-warning-container text-on-warning-container flex items-start gap-3">
          <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">warning</span>
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-lg">Deficit Alert: {topDeficit.name}</span>
            <span className="font-body text-body-sm">
              <strong>Reason:</strong> Supply-demand ratio is {topDeficit.sdRatio} ({topDeficit.arrivals.toLocaleString('en-IN')} qtl arrived vs {topDeficit.demand.toLocaleString('en-IN')} qtl demand). Unmet buyer demand: {Math.max(0, topDeficit.demand - topDeficit.arrivals).toLocaleString('en-IN')} qtl.
            </span>
          </div>
        </div>
      </section>

      {/* Grouped Bar Chart + Imbalance Summary */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <article className="xl:col-span-7 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">Supply vs Estimated Demand by Market</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Daily arrivals compared against wholesale demand (quintals)</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface">
                <span className="w-3 h-3 rounded-sm bg-primary inline-block" />
                Arrivals
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface">
                <span className="w-3 h-3 rounded-sm bg-accent inline-block" />
                Demand
              </span>
            </div>
          </header>

          <div className="w-full overflow-x-auto scroll-touch">
            <svg viewBox="0 0 760 240" className="w-full min-w-[540px] h-auto min-h-[190px] sm:min-h-[224px]" role="img" aria-label="Grouped bar chart comparing arrivals and estimated demand">
              {[0, 1, 2, 3].map((idx) => {
                const y = 30 + idx * 50;
                const val = Math.round(topScale * (1 - idx / 3));
                return (
                  <g key={idx}>
                    <line x1="56" y1={y} x2="740" y2={y} stroke={idx === 3 ? '#CBD5E1' : '#E2E8F0'} strokeWidth="1" />
                    <text x="48" y={y + 4} textAnchor="end" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">
                      {val.toLocaleString('en-IN')}
                    </text>
                  </g>
                );
              })}

              {markets.map((m, idx) => {
                const slotW = 680 / Math.max(1, markets.length);
                const center = 60 + slotW * (idx + 0.5);
                const barW = Math.min(28, Math.max(12, Math.floor(slotW * 0.28)));
                const hArr = Math.round((m.arrivals / topScale) * 150);
                const hDem = Math.round((m.demand / topScale) * 150);
                return (
                  <g key={m.id}>
                    <rect x={center - barW - 2} y={180 - hArr} width={barW} height={hArr} rx="3" fill="#14532D" />
                    <rect x={center + 2} y={180 - hDem} width={barW} height={hDem} rx="3" fill="#0D9488" />
                    <text x={center} y="204" textAnchor="middle" fill="#172033" fontWeight="600" fontSize="11" fontFamily="Instrument Sans, sans-serif">
                      {m.shortName}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </article>

        <article className="xl:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
          <header>
            <h2 className="font-headline text-title-lg text-on-surface">Market Imbalance Summary</h2>
            <p className="font-body text-body-sm text-on-surface-variant">Net surplus (+) or deficit (-) in quintals</p>
          </header>

          <div className="flex flex-col gap-3.5">
            {sortedByImbalance.map((m) => {
              const net = m.arrivals - m.demand;
              const toneClass = net > 200 ? 'text-warning' : net < -100 ? 'text-error' : 'text-success';
              return (
                <div key={m.id} className="p-3.5 rounded border border-outline-variant flex items-center justify-between gap-3">
                  <div>
                    <p className="font-label text-label-lg text-on-surface">{m.name}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Storage {m.storagePct}% full • {m.status}
                    </p>
                  </div>
                  <span className={`font-mono text-mono-md font-semibold tabular-nums ${toneClass}`}>
                    {net >= 0 ? `+${net.toLocaleString('en-IN')}` : net.toLocaleString('en-IN')} qtl
                  </span>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* Detailed Supply-Demand Table */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-title-lg text-on-surface">Market-Wise Arrivals, Storage &amp; Supply-Demand Ratio</h2>
        <div className="bg-surface border border-outline-variant rounded-md overflow-x-auto scroll-touch shadow-sm">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Market</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Arrivals (qtl)</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Est. Demand (qtl)</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Storage Used</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">S/D Ratio</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Wastage Risk</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Condition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {sortedByImbalance.map((m) => (
                <tr key={m.id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-3 font-semibold text-on-surface font-body text-body-md">{m.name}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{m.arrivals.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{m.demand.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{m.storagePct}% ({m.storageCap.toLocaleString('en-IN')} qtl)</td>
                  <td
                    className={`px-4 py-3 text-right tabular-nums font-mono text-mono-md font-semibold ${
                      m.statusTone === 'error'
                        ? 'text-error'
                        : m.statusTone === 'warning'
                        ? 'text-warning'
                        : 'text-success'
                    }`}
                  >
                    {m.sdRatio.toFixed(2)}
                  </td>
                  <td className={`px-4 py-3 text-right tabular-nums font-mono text-mono-md ${m.wastageRisk > 200 ? 'text-error' : m.wastageRisk > 0 ? 'text-warning' : 'text-on-surface-variant'}`}>
                    {m.wastageRisk} qtl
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
