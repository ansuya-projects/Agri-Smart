import { RECORDED_DATES, formatIsoDisplay, formatIsoShort } from '../lib/dateData';

export function DateUnavailableCard({
  selectedDate,
  onSelectDate,
  title,
  description,
  firestoreMatches = [],
}) {
  const formatted = formatIsoDisplay(selectedDate);

  return (
    <section
      role="status"
      aria-live="polite"
      className="bg-surface border border-warning/40 rounded-md p-6 shadow-sm flex flex-col gap-4"
    >
      <div className="flex items-start gap-3">
        <span className="material-symbols-outlined text-warning text-[24px] shrink-0 mt-0.5" aria-hidden="true">
          event_busy
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-title-lg text-on-surface">
            {title || `No market or prediction data available for ${formatted}`}
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {description ||
              `AgriSmart does not have verified APMC arrivals, market rates, or forecast outputs stored for ${formatted}. No synthetic prices are fabricated for missing dates. Select a recorded date below or upload CSV data in Data Management.`}
          </p>
        </div>
      </div>

      {firestoreMatches.length > 0 && (
        <div className="p-3.5 rounded bg-surface-container-low border border-outline-variant flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            Saved Firestore records found on {formatted}:
          </span>
          <ul className="flex flex-col gap-1">
            {firestoreMatches.map((item) => (
              <li key={item.id} className="font-body text-body-sm text-on-surface-variant">
                • <strong>{item.title}</strong> — {item.summary}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="font-label text-label-sm text-on-surface-variant">Recorded dates:</span>
        {[...RECORDED_DATES].reverse().map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => onSelectDate(d)}
            className={`px-3 py-1.5 min-h-[36px] rounded-full border font-label text-label-sm transition-colors duration-state-change ${
              d === selectedDate
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-surface border-outline-variant hover:border-primary text-on-surface'
            }`}
          >
            {formatIsoShort(d)}
          </button>
        ))}
      </div>
    </section>
  );
}
