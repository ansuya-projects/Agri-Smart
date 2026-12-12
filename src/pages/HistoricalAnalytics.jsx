import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { DateUnavailableCard } from '../components/DateUnavailableCard';
import { useApp } from '../context/AppContext';
import { CROPS, formatINR } from '../data/agriData';
import { parseIsoDateParts } from '../lib/dateData';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function HistoricalAnalytics() {
  const { selectedCrop, setSelectedCrop, selectedDate, setSelectedDate, dateSnapshot, importHistory } = useApp();
  const crop = dateSnapshot.crop;
  const summary = dateSnapshot.summary;

  const dateParts = parseIsoDateParts(selectedDate);
  const yearMatches2026 = dateParts?.year === 2026;
  const monthLimit = yearMatches2026 ? Math.min(12, Math.max(1, dateParts.month)) : 0;

  const vals = yearMatches2026
    ? summary.monthly2026.slice(0, monthLimit).map((v, i) =>
        i === monthLimit - 1 && dateSnapshot.available && dateSnapshot.kpis
          ? dateSnapshot.kpis.avgPrice
          : v
      )
    : [];

  const minVal = vals.length ? Math.floor((Math.min(...vals) * 0.85) / 100) * 100 : 0;
  const maxVal = vals.length ? Math.ceil((Math.max(...vals) * 1.1) / 100) * 100 : 1000;

  const pts = vals.map((v, i) => {
    const x = vals.length === 1 ? 335 : 65 + (i / (vals.length - 1)) * 539;
    const y = 30 + ((maxVal - v) / Math.max(1, maxVal - minVal)) * 150;
    return { x, y, v, m: MONTHS[i] };
  });

  const yTicks = [0, 1, 2, 3].map((i) => Math.round(maxVal - ((maxVal - minVal) * i) / 3));

  const visibleSeasons =
    monthLimit >= 10
      ? summary.seasonal
      : monthLimit >= 7
      ? summary.seasonal.filter((s) => !s.season.includes('Post-Monsoon'))
      : summary.seasonal.filter((s) => s.season.includes('Rabi'));

  return (
    <AppShell>
      {/* Header & Controls */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Historical Analytics</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Explore seasonal mandi price cycles, arrival volumes, and validated CSV dataset records.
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
            to="/data-management"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] w-full sm:w-auto rounded bg-surface border border-outline-variant hover:border-primary text-on-surface font-label text-label-lg transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">upload_file</span>
            <span>Manage CSV Datasets</span>
          </Link>
        </div>
      </section>

      {/* CSV Upload Status Banner */}
      <div role="status" className="p-4 rounded-md bg-success-container text-on-success-container flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">check_circle</span>
          <span className="font-body text-body-md">
            <strong>CSV Data Status:</strong> `{importHistory[0]?.filename || 'karnataka_mandi_2025_2026.csv'}` validated (18,420 rows • 0 missing prices • Standardized to ₹/qtl).
          </span>
        </div>
        <span className="font-mono text-mono-md">As of {dateSnapshot.formattedDate}</span>
      </div>

      {!yearMatches2026 ? (
        <DateUnavailableCard
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          firestoreMatches={dateSnapshot.firestoreMatches}
          title={`No historical annual records available for ${dateParts?.year || selectedDate}`}
          description="Historical seasonal comparisons and monthly mandi averages cover 2026 datasets. Choose a date in 2026 below to inspect monthly trends."
        />
      ) : (
        /* Charts */
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <article className="xl:col-span-7 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header>
            <h2 className="font-headline text-title-lg text-on-surface">
              Monthly Observed Price Trend (Jan – {MONTHS[monthLimit - 1]} 2026)
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {crop.name} average modal price through {dateSnapshot.formattedDate}
            </p>
          </header>

          <div className="w-full">
            <svg viewBox="0 0 640 220" className="w-full h-auto min-h-[185px] sm:min-h-[224px]" role="img" aria-label="Historical observed crop price chart">
              {yTicks.map((tick, idx) => {
                const y = 30 + idx * 50;
                return (
                  <g key={idx}>
                    <line x1="56" y1={y} x2="615" y2={y} stroke={idx === 3 ? '#CBD5E1' : '#E2E8F0'} strokeWidth="1" />
                    <text x="48" y={y + 4} textAnchor="end" fill="#64748B" fontSize="11" fontFamily="Source Code Pro, monospace">
                      {formatINR(tick)}
                    </text>
                  </g>
                );
              })}

              {pts.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#14532D"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                />
              )}

              {pts.map((p, idx) => (
                <g key={p.m}>
                  <circle cx={p.x} cy={p.y} r={idx === pts.length - 1 ? 5 : 3.5} fill="#14532D" />
                  {(pts.length <= 6 || idx % 2 === 0 || idx === pts.length - 1) && (
                    <text
                      x={p.x}
                      y="204"
                      textAnchor="middle"
                      fill={idx === pts.length - 1 ? '#172033' : '#475569'}
                      fontWeight={idx === pts.length - 1 ? '600' : '400'}
                      fontSize="11"
                      fontFamily="Instrument Sans, sans-serif"
                    >
                      {p.m}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </article>

        <article className="xl:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
          <header>
            <h2 className="font-headline text-title-lg text-on-surface">Seasonal &amp; Monthly Comparisons</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Observed arrival volume &amp; price patterns up to {dateSnapshot.formattedDate}
            </p>
          </header>
          <div className="divide-y divide-outline-variant">
            {visibleSeasons.map((s) => (
              <div key={s.season} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-label text-label-lg text-on-surface">{s.season}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Avg Arrivals: {s.arrivals}</p>
                </div>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">{s.price}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
      )}
    </AppShell>
  );
}
