export function UserAvatar({ src, name = '', size = 'sm' }) {
  const sizeClasses = size === 'lg' ? 'w-16 h-16 text-headline-md' : 'w-9 h-9 text-label-md';

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'User profile'}
        className={`${sizeClasses} rounded-full object-cover border border-outline-variant shrink-0`}
      />
    );
  }

  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : parts.length === 1
      ? parts[0].slice(0, 2).toUpperCase()
      : '';

  return (
    <span
      aria-label={name ? `${name} avatar` : 'User avatar'}
      className={`${sizeClasses} rounded-full bg-primary-container text-on-primary-container border border-outline-variant flex items-center justify-center font-headline font-semibold shrink-0 select-none`}
    >
      {initials || (
        <span className={`material-symbols-outlined ${size === 'lg' ? 'text-[28px]' : 'text-[18px]'}`} aria-hidden="true">
          person
        </span>
      )}
    </span>
  );
}
