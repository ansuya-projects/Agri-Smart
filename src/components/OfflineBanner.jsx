export function OfflineBanner({ context = 'workspace' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="p-3.5 sm:p-4 rounded-md bg-warning-container text-on-warning-container border border-warning/30 flex items-start gap-3"
    >
      <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
        wifi_off
      </span>
      <div className="flex flex-col gap-0.5 text-body-sm">
        <strong className="font-label text-label-md">Offline Mode Active</strong>
        <span>
          {context === 'auth'
            ? 'Internet connection required to sign in, verify SMS OTP, or create an account with Firebase.'
            : 'You are offline. Live mandi updates, AI price forecasts, and Cloud Firestore syncing are paused so outdated data is not treated as current.'}
        </span>
      </div>
    </div>
  );
}
