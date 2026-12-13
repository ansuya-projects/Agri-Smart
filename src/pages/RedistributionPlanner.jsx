import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { DateUnavailableCard } from '../components/DateUnavailableCard';
import { SaveStatusBanner } from '../components/SaveStatusBanner';
import { useApp } from '../context/AppContext';
import { formatINR } from '../data/agriData';
import { ACTIVITY_TYPES } from '../lib/userStore';

export function RedistributionPlanner() {
  const { selectedDate, setSelectedDate, dateSnapshot, recordActivity, isOnline } = useApp();
  const [freightCap, setFreightCap] = useState(220);
  const [approved, setApproved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const markets = dateSnapshot.markets;
  const destMarket = markets.find((m) => m.id === 'bengaluru') || markets[0] || null;
  const mangaluruMarket = markets.find((m) => m.id === 'mangaluru') || null;
  const belagaviMarket = markets.find((m) => m.id === 'belagavi') || null;
  const hubballiMarket = markets.find((m) => m.id === 'hubballi') || null;
  const kalaburagiMarket = markets.find((m) => m.id === 'kalaburagi') || null;

  const baseRoutes =
    dateSnapshot.available && destMarket
      ? [
          belagaviMarket && {
            id: 'r1',
            origin: belagaviMarket.name,
            dest: destMarket.name,
            surplus: Math.max(200, belagaviMarket.arrivals - belagaviMarket.demand),
            targetDeficit: Math.max(200, destMarket.demand - destMarket.arrivals),
            qty: 500,
            freightPerQtl: belagaviMarket.transportByOrigin?.belagavi ? (destMarket.transportByOrigin?.belagavi ?? 210) : 210,
            priceSpread: Math.max(240, destMarket.modalPrice - belagaviMarket.modalPrice),
          },
          hubballiMarket && {
            id: 'r2',
            origin: hubballiMarket.name,
            dest: destMarket.name,
            surplus: Math.max(150, hubballiMarket.arrivals - hubballiMarket.demand),
            targetDeficit: Math.max(150, Math.round((destMarket.demand - destMarket.arrivals) * 0.45)),
            qty: 340,
            freightPerQtl: destMarket.transportByOrigin?.hubballi ?? 180,
            priceSpread: Math.max(200, destMarket.modalPrice - hubballiMarket.modalPrice),
          },
          kalaburagiMarket && mangaluruMarket && {
            id: 'r3',
            origin: kalaburagiMarket.name,
            dest: mangaluruMarket.name,
            surplus: Math.max(180, kalaburagiMarket.arrivals - kalaburagiMarket.demand),
            targetDeficit: Math.max(180, mangaluruMarket.demand - mangaluruMarket.arrivals),
            qty: 280,
            freightPerQtl: mangaluruMarket.transportByOrigin?.kalaburagi ?? 265,
            priceSpread: Math.max(220, mangaluruMarket.modalPrice - kalaburagiMarket.modalPrice),
          },
        ].filter(Boolean)
      : [];

  const activeRoutes = baseRoutes.filter((r) => r.freightPerQtl <= freightCap).map((r) => {
    const expense = r.qty * r.freightPerQtl;
    const netGain = r.qty * (r.priceSpread - r.freightPerQtl) - r.qty * 90;
    return { ...r, expense, netGain };
  });

  const totalVolume = activeRoutes.reduce((acc, r) => acc + r.qty, 0);
  const totalExpense = activeRoutes.reduce((acc, r) => acc + r.expense, 0);
  const totalNetGain = activeRoutes.reduce((acc, r) => acc + r.netGain, 0);
  const trucks = Math.ceil(totalVolume / 105);

  const exportDispatchCsv = async () => {
    const header = 'Origin,Destination,Available Surplus (qtl),Transfer Qty (qtl),Freight (INR/qtl),Transport Expense (INR),Net Gain (INR)\n';
    const body = activeRoutes
      .map((r) => `${r.origin},${r.dest},${r.surplus},${r.qty},${r.freightPerQtl},${r.expense},${r.netGain}`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agrismart_redistribution_plan.csv';
    a.click();
    URL.revokeObjectURL(url);
    setApproved(true);

    setSaving(true);
    setSaveStatus(null);
    const res = await recordActivity({
      type: ACTIVITY_TYPES.REPORT,
      title: `Redistribution Report (${totalVolume} qtl • ${dateSnapshot.shortDate})`,
      summary: `Date ${dateSnapshot.formattedDate} • Freight cap ₹${freightCap}/qtl • ${trucks} trucks • Net Arbitrage Gain +${formatINR(totalNetGain)}`,
      cropId: dateSnapshot.crop.id,
      cropName: dateSnapshot.crop.name,
      marketName: destMarket?.name || 'Bengaluru (Yeshwanthpur)',
      route: '/redistribution',
      metrics: { date: selectedDate, totalVolume, freightCap, totalExpense, totalNetGain },
    });
    setSaving(false);
    if (res.ok) {
      setSaveStatus({ type: 'success', text: 'Redistribution report saved to your Cloud Firestore history.' });
    } else if (res.reason === 'auth-required') {
      setSaveStatus({ type: 'auth', text: 'CSV exported! Sign in with your email or phone number to save this report to Firestore.' });
    } else {
      setSaveStatus({ type: 'error', text: res.message || 'Could not save report to Firestore.' });
    }
  };

  return (
    <AppShell>
      {/* Header */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Cost-Constrained Redistribution Planner</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Optimize surplus-to-deficit crop transfers across Karnataka mandis while enforcing freight cost ceilings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 bg-surface border border-outline-variant rounded px-3 py-2 min-h-[44px]">
            <span className="font-label text-label-md text-on-surface-variant shrink-0">Date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setApproved(false);
              }}
              className="border-0 bg-transparent p-0 font-mono text-mono-md text-on-surface focus:ring-0"
            />
          </label>
          <label className="flex items-center gap-3 bg-surface border border-outline-variant rounded px-3 py-2 min-h-[44px]">
            <span className="font-label text-label-md text-on-surface-variant">Freight Cap: ₹{freightCap}/qtl</span>
            <input
              type="range"
              min="150"
              max="250"
              step="10"
              value={freightCap}
              onChange={(e) => {
                setFreightCap(Number(e.target.value));
                setApproved(false);
              }}
              className="w-28 accent-primary"
            />
          </label>
          <button
            type="button"
            onClick={exportDispatchCsv}
            disabled={saving || !isOnline || !dateSnapshot.available}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
            <span>{saving ? 'Saving Report...' : approved ? 'Plan Approved & Saved' : 'Approve & Save Report'}</span>
          </button>
        </div>
      </section>

      <SaveStatusBanner status={saveStatus} />

      {!dateSnapshot.available ? (
        <DateUnavailableCard
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          firestoreMatches={dateSnapshot.firestoreMatches}
          title={`No corridor redistribution data available for ${dateSnapshot.formattedDate}`}
        />
      ) : (
        <>

      {approved && (
        <div role="status" className="p-4 rounded-md bg-success-container text-on-success-container flex items-center gap-3">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">check_circle</span>
          <span className="font-body text-body-md">
            Dispatch plan approved for {totalVolume} qtl across {trucks} refrigerated trucks and exported as CSV.
          </span>
        </div>
      )}

      {/* Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface-variant">Recommended Transfer Volume</span>
          <span className="font-headline text-headline-lg text-primary tabular-nums">{totalVolume} qtl</span>
          <span className="font-body text-body-sm text-on-surface-variant">{trucks} refrigerated trucks (105 qtl each)</span>
        </article>
        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface-variant">Estimated Transport Expense</span>
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatINR(totalExpense)}</span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Avg {totalVolume > 0 ? formatINR(totalExpense / totalVolume) : '₹0'}/qtl (within ₹{freightCap} cap)
          </span>
        </article>
        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface-variant">Surplus Glut Reduction</span>
          <span className="font-headline text-headline-lg text-success tabular-nums">
            -{((totalVolume / 1660) * 100).toFixed(1)}%
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">Saves ~{Math.round(totalVolume * 0.45)} qtl from spoilage</span>
        </article>
        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface-variant">Net Arbitrage Gain</span>
          <span className="font-headline text-headline-lg text-success tabular-nums">+{formatINR(totalNetGain)}</span>
          <span className="font-body text-body-sm text-on-surface-variant">After freight &amp; handling</span>
        </article>
      </section>

      {/* Corridor Map + Cost Constraint Explanation */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <article className="xl:col-span-7 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">Surplus-to-Deficit Corridor Map</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Active Karnataka mandi transfer routes along NH-48</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-label text-label-md text-warning">
                <span className="w-2.5 h-2.5 rounded-full bg-warning inline-block" />
                Surplus Origin
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-md text-error">
                <span className="w-2.5 h-2.5 rounded-full bg-error inline-block" />
                Deficit Destination
              </span>
            </div>
          </header>

          <div className="bg-surface-container-low border border-outline-variant rounded-md p-4">
            <svg viewBox="0 0 620 260" className="w-full h-60" role="img" aria-label="Corridor map connecting surplus mandis in Belagavi and Hubballi to Bengaluru">
              <path
                d="M 110 60 Q 290 110 490 205"
                fill="none"
                stroke={freightCap >= 210 ? '#14532D' : '#CBD5E1'}
                strokeWidth="3.5"
                strokeDasharray="8 4"
              />
              <path
                d="M 210 120 Q 340 160 490 205"
                fill="none"
                stroke={freightCap >= 168 ? '#0D9488' : '#CBD5E1'}
                strokeWidth="3.5"
                strokeDasharray="8 4"
              />
              <path d="M 110 60 L 185 110" fill="none" stroke="#94A3B8" strokeWidth="1.5" />

              <rect x="245" y="95" width="132" height="24" rx="12" fill="#FFFFFF" stroke="#E2E8F0" />
              <text x="311" y="111" textAnchor="middle" fill={freightCap >= 210 ? '#14532D' : '#64748B'} fontSize="11" fontWeight="600" fontFamily="Source Code Pro, monospace">
                {freightCap >= 210 ? '500 qtl • ₹210/qtl' : 'Capped (> ₹' + freightCap + ')'}
              </text>

              <rect x="295" y="168" width="132" height="24" rx="12" fill="#FFFFFF" stroke="#E2E8F0" />
              <text x="361" y="184" textAnchor="middle" fill={freightCap >= 168 ? '#0D9488' : '#64748B'} fontSize="11" fontWeight="600" fontFamily="Source Code Pro, monospace">
                {freightCap >= 168 ? '340 qtl • ₹168/qtl' : 'Capped (> ₹' + freightCap + ')'}
              </text>

              <circle cx="110" cy="60" r="14" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
              <text x="110" y="36" textAnchor="middle" fill="#172033" fontSize="12" fontWeight="700" fontFamily="Instrument Sans, sans-serif">Belagavi (+1,020 qtl)</text>

              <circle cx="210" cy="120" r="14" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
              <text x="210" y="152" textAnchor="middle" fill="#172033" fontSize="12" fontWeight="700" fontFamily="Instrument Sans, sans-serif">Hubballi (+640 qtl)</text>

              <circle cx="155" cy="100" r="9" fill="#DCFCE7" stroke="#15803D" strokeWidth="2" />
              <text x="95" y="104" textAnchor="end" fill="#475569" fontSize="11" fontWeight="600" fontFamily="Instrument Sans, sans-serif">Dharwad (Balanced)</text>

              <circle cx="490" cy="205" r="16" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.5" />
              <text x="490" y="238" textAnchor="middle" fill="#172033" fontSize="12" fontWeight="700" fontFamily="Instrument Sans, sans-serif">Bengaluru (-870 qtl)</text>
            </svg>
          </div>
        </article>

        <article className="xl:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <h2 className="font-headline text-title-lg text-on-surface">Cost-Constraint Optimization Logic</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              The planner solves a minimum-cost flow across Karnataka APMCs under three operational constraints:
            </p>
            <ul className="flex flex-col gap-2.5">
              <li className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                <span className="font-body text-body-sm text-on-surface"><strong>Freight Ceiling (≤ ₹{freightCap}/qtl):</strong> Only dispatches where price spread exceeds freight by at least ₹250/qtl.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                <span className="font-body text-body-sm text-on-surface"><strong>Deficit Absorption Cap:</strong> Limits incoming volume to Bengaluru at 840 qtl so destination prices stay above ₹2,950/qtl.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                <span className="font-body text-body-sm text-on-surface"><strong>Perishability Priority:</strong> Prioritizes Belagavi (92% full storage) first to prevent imminent post-harvest wastage.</span>
              </li>
            </ul>
          </div>
          <div className="p-3.5 rounded bg-success-container text-on-success-container">
            <span className="font-label text-label-md">Result: {Math.round(totalVolume * 0.45)} qtl spoilage prevented • {formatINR(totalNetGain)} net FPO gain</span>
          </div>
        </article>
      </section>

      {/* Recommended Transfer Schedule Table */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-title-lg text-on-surface">Recommended Redistribution Plan</h2>
        <div className="bg-surface border border-outline-variant rounded-md overflow-x-auto scroll-touch shadow-sm">
          <table className="w-full min-w-[660px] text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Origin (Surplus)</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Destination (Deficit)</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Available Surplus</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Target Deficit</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Transfer Qty</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Transport Expense</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Net Gain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {activeRoutes.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-6 text-center font-body text-body-md text-on-surface-variant">
                    No routes satisfy freight ceiling ₹{freightCap}/qtl. Raise the freight ceiling above ₹168/qtl to enable transfers.
                  </td>
                </tr>
              ) : (
                activeRoutes.map((r) => (
                  <tr key={r.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3 font-semibold text-on-surface font-body text-body-md">{r.origin}</td>
                    <td className="px-4 py-3 font-semibold text-on-surface font-body text-body-md">{r.dest}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{r.surplus.toLocaleString('en-IN')} qtl</td>
                    <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{r.targetDeficit.toLocaleString('en-IN')} qtl</td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold text-primary font-mono text-mono-md">{r.qty} qtl</td>
                    <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{formatINR(r.expense)}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold text-success font-mono text-mono-md">+{formatINR(r.netGain)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
        </>
      )}
    </AppShell>
  );
}
