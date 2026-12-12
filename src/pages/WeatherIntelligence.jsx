import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { StatusPill } from '../components/StatusPill';
import { WEATHER_BELTS } from '../data/agriData';

const DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export function WeatherIntelligence() {
  const [beltId, setBeltId] = useState('dharwad');
  const belt = WEATHER_BELTS[beltId] || WEATHER_BELTS.dharwad;

  const tempPoints = belt.dailyTemp
    .map((deg, idx) => {
      const x = 94 + idx * 80;
      const y = Math.round(140 - (deg - 20) * 7.5);
      return { x, y, deg };
    });

  return (
    <AppShell>
      {/* Header & Belt Filter */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-headline-lg text-on-surface">Weather Intelligence</h1>
            <StatusPill tone="accent">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">science</span>
              Simulated Weather Data
            </StatusPill>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            Track temperature, rainfall anomalies, and synthetic weather indicators affecting crop supply and price volatility.
          </p>
        </div>

        <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2 self-start xl:self-auto">
          <span className="font-label text-label-md text-on-surface-variant">Growing Belt</span>
          <select
            value={beltId}
            onChange={(e) => setBeltId(e.target.value)}
            className="border-0 bg-transparent p-0 pr-6 font-label text-label-lg text-on-surface focus:ring-0"
          >
            <option value="dharwad">Dharwad – Hubballi Belt</option>
            <option value="belagavi">Belagavi – Krishna Belt</option>
            <option value="kolar">Kolar – Bengaluru Belt</option>
          </select>
        </label>
      </section>

      {/* Advisory */}
      <div role="alert" className="flex items-start gap-3 p-4 rounded-md bg-accent-container text-on-accent-container border border-outline-variant">
        <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">info</span>
        <span className="font-body text-body-md">
          <strong>Simulated Weather Advisory:</strong> Temperature, seasonal rainfall deviations, and synthetic weather stress indices below are simulated inputs used to model harvest disruption and mandi price volatility.
        </span>
      </div>

      {/* 4 Weather KPIs */}
      <section aria-label="Weather Indicators" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Temperature (Simulated)</span>
            <span className="material-symbols-outlined text-warning text-[20px]" aria-hidden="true">thermostat</span>
          </header>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">{belt.temp}</p>
          <span className="font-body text-body-sm text-on-surface-variant">{belt.tempNote}</span>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">7-Day Rainfall (Simulated)</span>
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">rainy</span>
          </header>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">{belt.rain}</p>
          <span className="font-body text-body-sm text-on-surface-variant">{belt.rainNote}</span>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Seasonal Rainfall</span>
            <span className="material-symbols-outlined text-success text-[20px]" aria-hidden="true">water_drop</span>
          </header>
          <p className="font-headline text-headline-lg text-success tabular-nums">{belt.seasonal}</p>
          <span className="font-body text-body-sm text-on-surface-variant">Above 10-year seasonal normal</span>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Synthetic Weather Indicator</span>
            <span className="material-symbols-outlined text-warning text-[20px]" aria-hidden="true">speed</span>
          </header>
          <div className="flex items-center gap-2">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">{belt.stress}</p>
            <StatusPill tone={belt.stressTone}>{belt.stressLabel}</StatusPill>
          </div>
          <span className="font-body text-body-sm text-on-surface-variant">Synthetic Harvest Disruption Index</span>
        </article>
      </section>

      {/* Chart + 3 Impact Cards */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <article className="xl:col-span-7 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">Simulated 7-Day Rainfall &amp; Temperature Outlook</h2>
              <p className="font-body text-body-sm text-on-surface-variant">{belt.name} • Daily precipitation (mm bars) and daytime high (°C line)</p>
            </div>
            <StatusPill tone="accent">Simulated Outlook</StatusPill>
          </header>

          <div className="w-full">
            <svg viewBox="0 0 640 220" className="w-full h-auto min-h-[185px] sm:min-h-[224px]" role="img" aria-label="Simulated 7-day rainfall bar chart and temperature line">
              <line x1="50" y1="30" x2="610" y2="30" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="50" y1="80" x2="610" y2="80" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="50" y1="130" x2="610" y2="130" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="50" y1="180" x2="610" y2="180" stroke="#CBD5E1" strokeWidth="1" />

              <text x="42" y="34" textAnchor="end" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">12mm</text>
              <text x="42" y="84" textAnchor="end" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">8mm</text>
              <text x="42" y="134" textAnchor="end" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">4mm</text>
              <text x="42" y="184" textAnchor="end" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">0mm</text>

              {belt.dailyRain.map((mm, idx) => {
                const h = Math.round((mm / 12) * 150);
                return <rect key={idx} x={78 + idx * 80} y={180 - h} width="32" height={h} rx="4" fill="#0D9488" />;
              })}

              <polyline
                fill="none"
                stroke="#14532D"
                strokeWidth="2.5"
                strokeDasharray="5 3"
                points={tempPoints.map((p) => `${p.x},${p.y}`).join(' ')}
              />
              {tempPoints.map((p, idx) => (
                <g key={idx}>
                  <circle cx={p.x} cy={p.y} r="4" fill="#14532D" />
                  <text x={p.x} y="202" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="Instrument Sans, sans-serif">
                    {DAYS[idx]}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </article>

        <div className="xl:col-span-5 flex flex-col gap-4 justify-between">
          {belt.impacts.map((imp) => (
            <article key={imp.title} className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-title-md text-on-surface">{imp.title}</h3>
                <StatusPill tone={imp.tone}>{imp.badge}</StatusPill>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">{imp.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Regional Weather & Volatility Table */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-title-lg text-on-surface">Regional Weather &amp; Supply Impact Summary (Simulated)</h2>
        <div className="bg-surface border border-outline-variant rounded-md overflow-x-auto scroll-touch shadow-sm">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Region</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Temp (°C)</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">7d Rainfall</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Seasonal Anomaly</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Exp. Supply Shift</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Volatility Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              <tr className="hover:bg-surface-container-low">
                <td className="px-4 py-3 text-on-surface font-body text-body-md font-semibold">Dharwad – Hubballi</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">27.4°C</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">14.2 mm</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">+11.4%</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">-14% arrivals</td>
                <td className="px-4 py-3"><StatusPill tone="warning">Moderate</StatusPill></td>
              </tr>
              <tr className="hover:bg-surface-container-low">
                <td className="px-4 py-3 text-on-surface font-body text-body-md font-semibold">Kolar – Bengaluru</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">25.8°C</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">22.6 mm</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">+16.8%</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">-22% arrivals</td>
                <td className="px-4 py-3"><StatusPill tone="error">High Volatility</StatusPill></td>
              </tr>
              <tr className="hover:bg-surface-container-low">
                <td className="px-4 py-3 text-on-surface font-body text-body-md font-semibold">Belagavi</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">28.9°C</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">4.1 mm</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md text-on-surface-variant">+2.1%</td>
                <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">+4% arrivals</td>
                <td className="px-4 py-3"><StatusPill tone="success">Low / Stable</StatusPill></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
