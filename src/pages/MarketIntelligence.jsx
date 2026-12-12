import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { CROPS, MARKETS, formatINR } from '../data/agriData';

export function MarketIntelligence() {
  const { selectedCrop, setSelectedCrop } = useApp();
  const markets = MARKETS[selectedCrop] || MARKETS.tomato;
  const crop = CROPS.find((c) => c.id === selectedCrop) || CROPS[0];

  const cards = markets.map((m) => {
    const transport = m.transportByOrigin.hubballi;
    const net40 = 40 * (m.modalPrice - transport - m.loadingPerQtl - m.cessPerQtl);
    return { ...m, transport, net40 };
  });
  const bestNet = Math.max(...cards.map((c) => c.net40));

  return (
    <AppShell>
      {/* Header & Crop Filter */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Market Intelligence</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Side-by-side comparison of Hubballi, Bengaluru, Belagavi, and Dharwad for a 40 qtl {crop.shortName} load from Hubballi Rural.
          </p>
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

          <div className="flex items-center gap-2 px-3 py-2 rounded bg-surface border border-outline-variant">
            <span className="w-2.5 h-2.5 rounded-full bg-success inline-block" />
            <span className="font-label text-label-sm text-on-surface-variant">Balanced</span>
            <span className="w-2.5 h-2.5 rounded-full bg-warning inline-block ml-2" />
            <span className="font-label text-label-sm text-on-surface-variant">Warning</span>
            <span className="w-2.5 h-2.5 rounded-full bg-error inline-block ml-2" />
            <span className="font-label text-label-sm text-on-surface-variant">Critical</span>
          </div>
        </div>
      </section>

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

        <div className="bg-surface border border-outline-variant rounded-md overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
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
    </AppShell>
  );
}
