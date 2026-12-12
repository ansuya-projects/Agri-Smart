const TONE_MAP = {
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
  accent: 'bg-accent-container text-on-accent-container',
  primary: 'bg-primary-container text-on-primary-container',
  neutral: 'bg-surface-container-low text-on-surface-variant',
};

export function StatusPill({ tone = 'neutral', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${TONE_MAP[tone] || TONE_MAP.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
