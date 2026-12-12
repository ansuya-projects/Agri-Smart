import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { PriceForecastChart } from '../components/PriceForecastChart';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { CROPS, CROP_SUMMARY, MARKETS, formatINR, rankMarketsForLoad } from '../data/agriData';
import { UI_TEXT } from '../data/translations';

export function OverviewDashboard() {
  const { language, selectedCrop, setSelectedCrop, selectedRegion, setSelectedRegion, selectedDate, setSelectedDate } = useApp();
  const t = UI_TEXT[language];
  const crop = CROPS.find((c) => c.id === selectedCrop) || CROPS[0];
  const summary = CROP_SUMMARY[selectedCrop] || CROP_SUMMARY.tomato;

  const allMarkets = MARKETS[selectedCrop] || MARKETS.tomato;
  const visibleMarkets = selectedRegion === 'all' ? allMarkets : allMarkets.filter((m) => m.region === selectedRegion);
  const maxMarketPrice = Math.max(...visibleMarkets.map((m) => m.modalPrice));

  const ranked = rankMarketsForLoad(selectedCrop, 'hubballi', 40);
  const bestMarket = ranked[0];
  const localMarket = ranked.find((m) => m.id === 'hubballi') || ranked[ranked.length - 1];
  const spreadPerQtl = bestMarket.netPerQtl - localMarket.netPerQtl;

  const barColors = ['bg-primary', 'bg-secondary', 'bg-accent', 'bg-warning'];

  return (
    <AppShell>
      {/* Greeting & Global Filters */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">{t.greeting}</h1>
          <p className="font-body text-body-md text-on-surface-variant">{t.greetingSub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2">
            <span className="font-label text-label-md text-on-surface-variant">Crop</span>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="border-0 bg-transparent p-0 pr-6 font-label text-label-lg text-on-surface focus:ring-0"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2">
            <span className="font-label text-label-md text-on-surface-variant">Region</span>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="border-0 bg-transparent p-0 pr-6 font-label text-label-lg text-on-surface focus:ring-0"
            >
              <option value="all">All Karnataka</option>
              <option value="north">North Karnataka</option>
              <option value="central">Central &amp; South</option>
            </select>
          </label>

          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2">
            <span className="font-label text-label-md text-on-surface-variant">Date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border-0 bg-transparent p-0 font-mono text-mono-md text-on-surface focus:ring-0"
            />
          </label>
        </div>
      </section>

      {/* 6 Summary KPI Cards */}
      <section aria-label="Key Market Metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Total Markets Monitored</span>
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">storefront</span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">48 APMCs</span>
            <span className="font-label text-label-md text-success tabular-nums">100% live</span>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Average Crop Price ({crop.shortName})</span>
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">currency_rupee</span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatINR(summary.avgPrice)}/qtl</span>
            <span className="font-label text-label-md text-success tabular-nums">{summary.avgChange7d}</span>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Markets with Surplus</span>
            <span className="material-symbols-outlined text-warning text-[20px]" aria-hidden="true">inventory_2</span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">{summary.surplusYards} Yards</span>
            <StatusPill tone="warning">Glut Risk</StatusPill>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Markets with Shortage</span>
            <span className="material-symbols-outlined text-error text-[20px]" aria-hidden="true">production_quantity_limits</span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">{summary.shortageYards} Yards</span>
            <StatusPill tone="error">High Demand</StatusPill>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Predicted Price Change (7d)</span>
            <span className="material-symbols-outlined text-on-accent-container text-[20px]" aria-hidden="true">auto_awesome</span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">{summary.predictedChange7d}</span>
            <StatusPill tone="accent">AI Forecast</StatusPill>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Potential Revenue Opportunity</span>
            <span className="material-symbols-outlined text-success text-[20px]" aria-hidden="true">savings</span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">{summary.revenueOpportunity}</span>
            <span className="font-body text-body-sm text-on-surface-variant">{summary.opportunityNote}</span>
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
            <span className="font-label text-label-md text-primary-container">Updated for {selectedDate}</span>
          </div>
          <h2 className="font-headline text-headline-md text-on-primary">
            Sell {crop.name} at {bestMarket.name}
          </h2>
          <p className="font-body text-body-md text-primary-container">
            {bestMarket.shortName} shows a {bestMarket.status.toLowerCase()} (S/D ratio {bestMarket.sdRatio}, modal price {formatINR(bestMarket.modalPrice)}/qtl). After {formatINR(bestMarket.transportPerQtl)}/qtl transport from Hubballi, your estimated net revenue is {formatINR(bestMarket.netPerQtl)}/qtl — {formatINR(Math.max(0, spreadPerQtl))}/qtl higher than local Hubballi sales.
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
              <h2 className="font-headline text-title-lg text-on-surface">Historical vs Predicted Price ({crop.shortName})</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Observed APMC prices (solid) vs XGBoost 7-day forecast (dashed)</p>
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

          <PriceForecastChart
            observed={summary.observedSeries}
            forecast={summary.forecastSeries[7]}
            width={640}
            height={240}
            splitLabel="Forecast Horizon"
          />
        </article>

        <article className="xl:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">Regional Market Price Comparison</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Modal price per quintal ({selectedDate})</p>
            </div>
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">bar_chart</span>
          </header>
          <div className="flex flex-col gap-4 my-auto">
            {[...visibleMarkets]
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
            <h2 className="font-headline text-title-lg text-on-surface">Market Imbalance Alerts</h2>
            <Link to="/supply-demand" className="font-label text-label-md text-primary hover:underline">View all</Link>
          </header>
          <div className="flex flex-col gap-3">
            <div role="alert" className="p-3.5 rounded-md bg-error-container text-on-error-container flex items-start gap-3">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-lg">Bengaluru Shortage (Ratio 0.62)</span>
                <span className="font-body text-body-sm">Arrivals fell 28% due to highway rainfall; strong price upside.</span>
              </div>
            </div>
            <div role="alert" className="p-3.5 rounded-md bg-warning-container text-on-warning-container flex items-start gap-3">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">warning</span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-lg">Belagavi Surplus Risk (Ratio 1.48)</span>
                <span className="font-body text-body-sm">Cold storage at 92% capacity; divert 420 qtl to avoid spoilage.</span>
              </div>
            </div>
          </div>
        </article>

        <article className="lg:col-span-4 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-on-surface">Recent Price Movements</h2>
            <span className="font-label text-label-md text-on-surface-variant">24h change</span>
          </header>
          <div className="divide-y divide-outline-variant">
            <div className="py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="font-label text-label-lg text-on-surface">Tomato (Hybrid)</p>
                <p className="font-body text-body-sm text-on-surface-variant">Bengaluru APMC</p>
              </div>
              <div className="text-right tabular-nums">
                <p className="font-mono text-mono-md text-on-surface font-semibold">₹3,120</p>
                <p className="font-label text-label-sm text-success">+4.7%</p>
              </div>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="font-label text-label-lg text-on-surface">Onion (Red)</p>
                <p className="font-body text-body-sm text-on-surface-variant">Hubballi APMC</p>
              </div>
              <div className="text-right tabular-nums">
                <p className="font-mono text-mono-md text-on-surface font-semibold">₹2,180</p>
                <p className="font-label text-label-sm text-error">-2.1%</p>
              </div>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="font-label text-label-lg text-on-surface">Maize (Yellow)</p>
                <p className="font-body text-body-sm text-on-surface-variant">Dharwad APMC</p>
              </div>
              <div className="text-right tabular-nums">
                <p className="font-mono text-mono-md text-on-surface font-semibold">₹2,290</p>
                <p className="font-label text-label-sm text-success">+1.3%</p>
              </div>
            </div>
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
            14mm rainfall expected in 48h may slow harvest arrivals, supporting firm tomato prices early next week.
          </p>
          <Link to="/weather" className="font-label text-label-md text-primary hover:underline">
            Open Weather Intelligence →
          </Link>
        </article>
      </section>
    </AppShell>
  );
}
