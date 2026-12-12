import { Link } from 'react-router-dom';

export function SaveStatusBanner({ status }) {
  if (!status) return null;
  const isError = status.type === 'error';
  const isAuth = status.type === 'auth';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`p-3.5 rounded-md flex flex-wrap items-center justify-between gap-3 ${
        isError
          ? 'bg-error-container text-on-error-container'
          : isAuth
          ? 'bg-warning-container text-on-warning-container'
          : 'bg-success-container text-on-success-container'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
          {isError ? 'error' : isAuth ? 'lock' : 'check_circle'}
        </span>
        <span className="font-body text-body-sm">{status.text}</span>
      </div>
      {isAuth && (
        <Link to="/signin" className="font-label text-label-md underline shrink-0">
          Sign In
        </Link>
      )}
    </div>
  );
}
