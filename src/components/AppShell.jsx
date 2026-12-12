import { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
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
  const { language, toggleLanguage, alertHistory, settings, setSelectedCrop, authUser, signOut } = useApp();
  const t = UI_TEXT[language];
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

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
        navigate('/dashboard');
      },
    })).filter((item) => item.label.toLowerCase().includes(q));
    return [...cropMatches, ...pageMatches].slice(0, 6);
  }, [searchQuery, t.nav, navigate, setSelectedCrop]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-on-background">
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
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 shrink-0 min-h-screen bg-surface border-r border-outline-variant flex flex-col justify-between transform transition-transform duration-surface-enter ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col gap-4 p-4">
          <div className="flex items-center justify-between px-2 py-1">
            <Link to="/" className="flex items-center gap-2.5" onClick={() => setSidebarOpen(false)}>
              <span className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">eco</span>
              </span>
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-on-surface leading-none">AgriSmart</span>
                <span className="font-label text-label-sm text-on-surface-variant">{t.brandSub}</span>
              </div>
            </Link>
            <button
              type="button"
              className="lg:hidden p-1.5 rounded text-on-surface-variant hover:bg-surface-container-low"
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
                    ? 'flex items-center gap-3 px-3 py-2 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change'
                    : 'flex items-center gap-3 px-3 py-2 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface font-body text-body-md transition-colors duration-state-change'
                }
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{item.icon}</span>
                <span>{t.nav[item.key]}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-outline-variant">
          <div className="p-3 rounded-md bg-primary-container text-on-primary-container flex flex-col gap-1">
            <span className="font-label text-label-md">{t.fpoSyncTitle}</span>
            <span className="font-body text-body-sm">{t.fpoSyncSub}</span>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="h-16 bg-surface border-b border-outline-variant px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>

            <div className="relative hidden sm:flex items-center w-full max-w-md">
              <span className="material-symbols-outlined text-outline text-[18px] absolute left-3 pointer-events-none" aria-hidden="true">search</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 rounded border border-outline-variant bg-background text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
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
                      className="w-full px-3.5 py-2.5 text-left hover:bg-surface-container-low flex items-center justify-between gap-2"
                    >
                      <span className="font-label text-label-md text-on-surface">{m.label}</span>
                      <span className="font-body text-body-sm text-on-surface-variant">{m.sub}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface border border-outline-variant">
              <span className="material-symbols-outlined text-primary text-[16px]" aria-hidden="true">location_on</span>
              <span className="font-label text-label-md">{t.regionBadge}</span>
            </div>

            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-outline-variant hover:bg-surface-container-low text-on-surface transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">translate</span>
              <span className="font-label text-label-md">{t.langToggle}</span>
            </button>

            <div className="relative">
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
                <div className="absolute right-0 mt-2 w-80 bg-surface border border-outline-variant rounded-md shadow-lg z-30 p-3 flex flex-col gap-2">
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
              <div className="flex items-center gap-2 pl-2 border-l border-outline-variant">
                <Link to="/settings" className="flex items-center gap-2.5 hover:opacity-90">
                  <img
                    src="/images/avatar_profile.jpg"
                    alt={settings.name}
                    className="w-9 h-9 rounded-full object-cover border border-outline-variant"
                  />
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
                  className="inline-flex items-center justify-center w-9 h-9 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-error transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/signin"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">login</span>
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
          {children}
        </main>
      </div>
    </div>
  );
}
