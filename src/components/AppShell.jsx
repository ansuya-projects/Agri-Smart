import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { OfflineBanner } from './OfflineBanner';
import { UserAvatar } from './UserAvatar';
import { useApp } from '../context/AppContext';
import { ACTIVITY_TYPES } from '../lib/userStore';
import { UI_TEXT } from '../data/translations';
import { CROPS } from '../data/agriData';

const NAV_ITEMS = [
  { to: '/dashboard', icon: 'dashboard', key: 'dashboard' },
  { to: '/predictions', icon: 'trending_up', key: 'predictions' },
  { to: '/markets', icon: 'storefront', key: 'markets' },
  { to: '/supply-demand', icon: 'balance', key: 'supplyDemand' },
  { to: '/recommendation', icon: 'recommend', key: 'recommendation' },
  { to: '/simulator', icon: 'tune', key: 'simulator' },
  { to: '/redistribution', icon: 'local_shipping', key: 'redistribution' },
  { to: '/weather', icon: 'partly_cloudy_day', key: 'weather' },
  { to: '/profit-calculator', icon: 'calculate', key: 'profit' },
  { to: '/assistant', icon: 'smart_toy', key: 'assistant' },
  { to: '/connect', icon: 'handshake', key: 'connect' },
  { to: '/alerts', icon: 'notifications_active', key: 'alerts' },
  { to: '/analytics', icon: 'history', key: 'analytics' },
  { to: '/data-management', icon: 'upload_file', key: 'dataManagement' },
  { to: '/settings', icon: 'settings', key: 'settings' },
];

export function AppShell({ children }) {
  const {
    language,
    toggleLanguage,
    alertHistory,
    settings,
    setSelectedCrop,
    authUser,
    signOut,
    recordActivity,
    isOnline,
    canInstall,
    promptInstall,
  } = useApp();
  const t = UI_TEXT[language];
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchBoxRef = useRef(null);
  const notifBoxRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
        setNotifOpen(false);
        setSearchQuery('');
      }
    };
    const onPointerDown = (e) => {
      if (notifBoxRef.current && !notifBoxRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const pageMatches = NAV_ITEMS.map((n) => ({
      label: t.nav[n.key],
      sub: 'Module',
      action: () => navigate(n.to),
    })).filter((item) => item.label.toLowerCase().includes(q));
    const cropMatches = CROPS.map((c) => ({
      label: c.name,
      sub: 'Select Crop & View Dashboard',
      action: () => {
        setSelectedCrop(c.id);
        recordActivity({
          type: ACTIVITY_TYPES.SEARCH,
          title: `Searched crop: ${c.name}`,
          summary: `Opened Overview Dashboard for ${c.name} (${c.category})`,
          cropId: c.id,
          cropName: c.name,
          route: '/dashboard',
        });
        navigate('/dashboard');
      },
    })).filter((item) => item.label.toLowerCase().includes(q));
    return [...cropMatches, ...pageMatches].slice(0, 6);
  }, [searchQuery, t.nav, navigate, setSelectedCrop, recordActivity]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-on-background overflow-x-clip">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-on-background/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Persistent Sidebar */}
      <aside
        id="app-sidebar"
        aria-label="Sidebar Navigation"
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 sm:w-64 shrink-0 h-screen lg:min-h-screen overflow-y-auto scroll-touch bg-surface border-r border-outline-variant flex flex-col justify-between transform transition-transform duration-surface-enter ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col gap-4 p-4">
          <div className="flex items-center justify-between px-2 py-1">
            <Link to="/" className="flex items-center gap-2.5" onClick={() => setSidebarOpen(false)}>
              <img
                src="/images/agrismart-logo.jpg"
                alt="AgriSmart logo"
                className="w-9 h-9 rounded object-cover border border-outline-variant bg-surface shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-on-surface leading-none">AgriSmart</span>
                <span className="font-label text-label-sm text-on-surface-variant">{t.brandSub}</span>
              </div>
            </Link>
            <button
              type="button"
              className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded text-on-surface-variant hover:bg-surface-container-low"
              aria-label="Close navigation"
              onClick={() => setSidebarOpen(false)}
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <nav aria-label="Primary Navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  isActive
                    ? 'flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change'
                    : 'flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface font-body text-body-md transition-colors duration-state-change'
                }
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{item.icon}</span>
                <span>{t.nav[item.key]}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-outline-variant flex flex-col gap-3">
          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">install_mobile</span>
              <span>Install AgriSmart App</span>
            </button>
          )}
          <div className="p-3 rounded-md bg-primary-container text-on-primary-container flex flex-col gap-1">
            <span className="font-label text-label-md">{t.fpoSyncTitle}</span>
            <span className="font-body text-body-sm">{t.fpoSyncSub}</span>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="bg-surface border-b border-outline-variant px-3 sm:px-4 lg:px-6 py-2 sm:py-0 sm:h-16 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 sticky top-0 z-20">
          <div className="flex items-center justify-between gap-2 sm:gap-3 flex-1 min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
              <button
                type="button"
                className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded border border-outline-variant text-on-surface hover:bg-surface-container-low shrink-0"
                aria-label="Open navigation"
                aria-expanded={sidebarOpen}
                aria-controls="app-sidebar"
                onClick={() => setSidebarOpen(true)}
              >
                <span className="material-symbols-outlined text-[20px]">menu</span>
              </button>

              <Link to="/dashboard" className="lg:hidden flex items-center gap-2 min-w-0 sm:hidden">
                <img
                  src="/images/agrismart-logo.jpg"
                  alt="AgriSmart logo"
                  className="w-8 h-8 rounded object-cover border border-outline-variant bg-surface shrink-0"
                />
                <span className="font-headline text-title-md text-on-surface truncate">AgriSmart</span>
              </Link>

              <div ref={searchBoxRef} className="relative hidden sm:flex items-center w-full max-w-md">
                <span className="material-symbols-outlined text-outline text-[18px] absolute left-3 pointer-events-none" aria-hidden="true">search</span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="w-full pl-9 pr-3 py-2 min-h-[40px] rounded border border-outline-variant bg-background text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                />
                {searchMatches.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-outline-variant rounded-md shadow-lg z-30 divide-y divide-outline-variant">
                    {searchMatches.map((m, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          m.action();
                          setSearchQuery('');
                        }}
                        className="w-full px-3.5 py-2.5 min-h-[44px] text-left hover:bg-surface-container-low flex items-center justify-between gap-2"
                      >
                        <span className="font-label text-label-md text-on-surface">{m.label}</span>
                        <span className="font-body text-body-sm text-on-surface-variant">{m.sub}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              {!isOnline && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">wifi_off</span>
                  <span className="hidden xs:inline">Offline</span>
                </span>
              )}

              {canInstall && (
                <button
                  type="button"
                  onClick={promptInstall}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-full bg-primary text-on-primary hover:bg-secondary font-label text-label-md transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">install_mobile</span>
                  <span>Install</span>
                </button>
              )}

              <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface border border-outline-variant">
                <span className="material-symbols-outlined text-primary text-[16px]" aria-hidden="true">location_on</span>
                <span className="font-label text-label-md">{t.regionBadge}</span>
              </div>

              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[40px] rounded-full bg-surface border border-outline-variant hover:bg-surface-container-low text-on-surface transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">translate</span>
                <span className="font-label text-label-sm sm:text-label-md">{t.langToggle}</span>
              </button>

              <div ref={notifBoxRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  aria-label={`${alertHistory.length} price notifications`}
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-surface text-on-surface-variant border border-outline-variant hover:bg-surface-container-low hover:text-on-surface transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">notifications</span>
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-error text-on-error tabular-nums font-label text-label-sm">
                    {alertHistory.length}
                  </span>
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-1.5rem))] bg-surface border border-outline-variant rounded-md shadow-lg z-30 p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between pb-2 border-b border-outline-variant">
                      <span className="font-headline text-title-md text-on-surface">Recent Alerts</span>
                      <Link
                        to="/alerts"
                        onClick={() => setNotifOpen(false)}
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        Manage rules
                      </Link>
                    </div>
                    <div className="divide-y divide-outline-variant max-h-64 overflow-y-auto">
                      {alertHistory.map((item) => (
                        <div key={item.id} className="py-2 flex items-start gap-2">
                          <span className="material-symbols-outlined text-[16px] text-primary mt-0.5" aria-hidden="true">{item.icon}</span>
                          <div>
                            <p className="font-label text-label-sm text-on-surface">{item.message}</p>
                            <p className="font-body text-body-sm text-on-surface-variant">{item.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {authUser ? (
                <div className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 border-l border-outline-variant">
                  <Link to="/settings" aria-label="Account settings" className="flex items-center gap-2.5 hover:opacity-90 min-h-[40px]">
                    <UserAvatar src={settings.avatarUrl} name={settings.name} size="sm" />
                    <div className="hidden xl:flex flex-col">
                      <span className="font-label text-label-md text-on-surface leading-tight">{settings.name}</span>
                      <span className="font-body text-body-sm text-on-surface-variant leading-tight">{settings.role}</span>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      signOut();
                      navigate('/signin');
                    }}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className="inline-flex items-center justify-center w-10 h-10 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-error transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
                  </button>
                </div>
              ) : (
                <Link
                  to="/signin"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 min-h-[40px] rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-sm sm:text-label-md transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">login</span>
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Search Input */}
          <div className="relative sm:hidden flex items-center w-full">
            <span className="material-symbols-outlined text-outline text-[18px] absolute left-3 pointer-events-none" aria-hidden="true">search</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 min-h-[42px] rounded border border-outline-variant bg-background text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
            />
            {searchMatches.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-outline-variant rounded-md shadow-lg z-30 divide-y divide-outline-variant">
                {searchMatches.map((m, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      m.action();
                      setSearchQuery('');
                    }}
                    className="w-full px-3.5 py-2.5 min-h-[44px] text-left hover:bg-surface-container-low flex items-center justify-between gap-2"
                  >
                    <span className="font-label text-label-md text-on-surface">{m.label}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">{m.sub}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-5 sm:gap-6 min-w-0">
          {!isOnline && <OfflineBanner context="workspace" />}
          {children}
        </main>
      </div>
    </div>
  );
}
