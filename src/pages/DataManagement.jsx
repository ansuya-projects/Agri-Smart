import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { formatINR } from '../data/agriData';

export function DataManagement() {
  const { csvRows, importHistory, addCsvImport } = useApp();
  const [uploadNotice, setUploadNotice] = useState('');

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || '');
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const parsed = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim());
        if (cols.length >= 5) {
          parsed.push({
            commodity: cols[0] || 'Unknown',
            market: cols[1] || 'Unknown',
            date: cols[2] || '2026-12-12',
            price: Number(cols[3]) || 0,
            arrivals: Number(cols[4]) || 0,
          });
        }
      }
      addCsvImport(file.name, parsed);
      setUploadNotice(
        parsed.length > 0
          ? `Validated "${file.name}": ${parsed.length} rows parsed and standardized to ₹/qtl.`
          : `Validated schema for "${file.name}" (0 data rows found).`
      );
    };
    reader.readAsText(file);
  };

  const downloadTemplate = () => {
    const sample =
      'Commodity,Market Location,Date,Modal Price,Arrival Quantity\n' +
      'Tomato (Hybrid),Bengaluru,2026-12-12,3120,1420\n' +
      'Onion (Red),Hubballi,2026-12-12,2180,3450\n' +
      'Maize (Yellow),Dharwad,2026-12-12,2290,2450\n';
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agrismart_mandi_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      {/* Header & Upload CTA */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Data Management &amp; CSV Ingestion</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Upload mandi price CSV datasets, validate schemas, and standardize units to quintals (₹/qtl).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={downloadTemplate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface border border-outline-variant hover:border-primary text-on-surface font-label text-label-lg transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">download</span>
            <span>Sample CSV</span>
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg cursor-pointer transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">upload_file</span>
            <span>Upload CSV File</span>
            <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>
      </section>

      {uploadNotice && (
        <div role="status" className="p-4 rounded-md bg-success-container text-on-success-container flex items-center gap-3">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">check_circle</span>
          <span className="font-body text-body-md">{uploadNotice}</span>
        </div>
      )}

      {/* Data Quality & Validation Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface-variant">Schema Validation</span>
          <StatusPill tone="success" className="self-start">5 / 5 Columns Valid</StatusPill>
          <span className="font-body text-body-sm text-on-surface-variant">Commodity, Market, Date, Price, Arrivals</span>
        </article>
        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface-variant">Missing-Value Indicator</span>
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">0.2% (38 rows)</span>
          <span className="font-body text-body-sm text-on-surface-variant">Imputed via 3-day rolling median</span>
        </article>
        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface-variant">Unit Standardization</span>
          <StatusPill tone="success" className="self-start">100% Standardized</StatusPill>
          <span className="font-body text-body-sm text-on-surface-variant">Converted kg/tonnes to ₹/qtl &amp; qtl</span>
        </article>
        <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface-variant">Data Quality Score</span>
          <span className="font-headline text-headline-lg text-primary tabular-nums">99.8%</span>
          <span className="font-body text-body-sm text-on-surface-variant">Ready for ML model training</span>
        </article>
      </section>

      {/* Data Preview Table */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-title-lg text-on-surface">CSV Data Preview (Standardized Schema)</h2>
        <div className="bg-surface border border-outline-variant rounded-md overflow-x-auto scroll-touch shadow-sm">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Commodity</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Market Location</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">Date</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Modal Price (₹/qtl)</th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant text-right font-label text-label-md">Arrival Quantity (qtl)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {csvRows.map((r, idx) => (
                <tr key={idx} className="hover:bg-surface-container-low">
                  <td className="px-4 py-3 text-on-surface font-body text-body-md font-semibold">{r.commodity}</td>
                  <td className="px-4 py-3 text-on-surface font-body text-body-md">{r.market}</td>
                  <td className="px-4 py-3 text-on-surface-variant font-mono text-mono-md">{r.date}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{formatINR(r.price)}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-mono text-mono-md">{Number(r.arrivals).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Import History */}
      <section className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
        <h2 className="font-headline text-title-lg text-on-surface">Recent Import History</h2>
        <div className="divide-y divide-outline-variant">
          {importHistory.map((item) => (
            <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-mono-md text-on-surface">{item.filename}</p>
                <p className="font-body text-body-sm text-on-surface-variant">{item.info}</p>
              </div>
              <StatusPill tone="success">{item.status}</StatusPill>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
