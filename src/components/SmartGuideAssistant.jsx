import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  SMART_GUIDE_STEPS,
  SMART_GUIDE_STORAGE_KEY,
  SMART_GUIDE_UI,
} from '../data/smartGuideSteps';

function readGuidePrefs() {
  try {
    const raw = localStorage.getItem(SMART_GUIDE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeGuidePrefs(patch) {
  try {
    const current = readGuidePrefs() || {};
    localStorage.setItem(
      SMART_GUIDE_STORAGE_KEY,
      JSON.stringify({ ...current, ...patch, updatedAt: Date.now() })
    );
  } catch {
    // ignore storage errors
  }
}

function resolveTargetElement(selector, fallbackSelector) {
  if (typeof document === 'undefined') return null;
  const primary = selector ? document.querySelector(selector) : null;
  if (primary) {
    const rect = primary.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return primary;
  }
  const fallback = fallbackSelector ? document.querySelector(fallbackSelector) : null;
  if (fallback) {
    const rect = fallback.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return fallback;
  }
  return null;
}

export function SmartGuideAssistant() {
  const { language } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const lang = language === 'kn' ? 'kn' : 'en';
  const ui = SMART_GUIDE_UI[lang];

  const [mode, setMode] = useState('idle'); // 'idle' | 'welcome' | 'menu' | 'features' | 'explore' | 'tour'
  const [stepIndex, setStepIndex] = useState(0);
  const [hasSeenTour, setHasSeenTour] = useState(() => Boolean(readGuidePrefs()?.seen));
  const [spotlightRect, setSpotlightRect] = useState(null);
  const [cursorPos, setCursorPos] = useState({ x: 40, y: 40, visible: false });

  const activeTargetRef = useRef(null);
  const pollTimerRef = useRef(null);
  const scrolledForKeyRef = useRef('');

  const isSpotlightActive = mode === 'tour' || mode === 'explore';
  const activeStep = useMemo(() => {
    if (mode === 'explore') return SMART_GUIDE_STEPS[0];
    if (mode === 'tour') return SMART_GUIDE_STEPS[stepIndex] || SMART_GUIDE_STEPS[0];
    return null;
  }, [mode, stepIndex]);

  // First-time visit welcome prompt (once per browser, skipped on /signin)
  useEffect(() => {
    if (hasSeenTour || location.pathname === '/signin') return undefined;
    const timer = setTimeout(() => {
      const prefs = readGuidePrefs();
      if (!prefs?.seen) {
        setMode((prev) => (prev === 'idle' ? 'welcome' : prev));
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [hasSeenTour, location.pathname]);

  const updateSpotlightGeometry = useCallback(() => {
    const el = activeTargetRef.current;
    if (!el || !document.contains(el)) {
      setSpotlightRect(null);
      setCursorPos((prev) => ({ ...prev, visible: false }));
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;

    const pad = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const top = Math.max(8, r.top - pad);
    const left = Math.max(8, r.left - pad);
    const width = Math.min(vw - left - 8, r.width + pad * 2);
    const height = Math.min(vh - top - 8, r.height + pad * 2);

    setSpotlightRect({ top, left, width: Math.max(40, width), height: Math.max(36, height) });

    // Place animated cursor near upper-center/left of highlighted target inside viewport
    const cx = Math.min(vw - 44, Math.max(18, r.left + Math.min(r.width * 0.25, 110)));
    const cy = Math.min(vh - 48, Math.max(18, r.top + Math.min(r.height * 0.3, 44)));
    setCursorPos({ x: cx, y: cy, visible: true });
  }, []);

  // Navigate to step route and locate + scroll to highlighted target safely
  useEffect(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    if (!isSpotlightActive || !activeStep) {
      activeTargetRef.current = null;
      setSpotlightRect(null);
      setCursorPos((prev) => ({ ...prev, visible: false }));
      return undefined;
    }

    if (location.pathname !== activeStep.route) {
      activeTargetRef.current = null;
      setSpotlightRect(null);
      navigate(activeStep.route);
      return undefined;
    }

    const stepKey = `${mode}:${activeStep.id}:${location.pathname}`;
    let attempts = 0;

    const tryAttach = () => {
      attempts += 1;
      const el = resolveTargetElement(activeStep.selector, activeStep.fallbackSelector);
      if (el) {
        activeTargetRef.current = el;
        if (scrolledForKeyRef.current !== stepKey) {
          scrolledForKeyRef.current = stepKey;
          try {
            el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
          } catch {
            el.scrollIntoView();
          }
        }
        updateSpotlightGeometry();
        if (attempts >= 5 && pollTimerRef.current) {
          clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
        }
      } else if (attempts >= 20 && pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };

    tryAttach();
    pollTimerRef.current = setInterval(tryAttach, 150);

    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, [activeStep, isSpotlightActive, location.pathname, mode, navigate, updateSpotlightGeometry]);

  // Keep spotlight & cursor synced during scrolling and viewport resize
  useEffect(() => {
    if (!isSpotlightActive) return undefined;
    const onSync = () => updateSpotlightGeometry();
    window.addEventListener('scroll', onSync, { passive: true, capture: true });
    window.addEventListener('resize', onSync, { passive: true });
    return () => {
      window.removeEventListener('scroll', onSync, { capture: true });
      window.removeEventListener('resize', onSync);
    };
  }, [isSpotlightActive, updateSpotlightGeometry]);

  // Escape key closes active guide cleanly
  useEffect(() => {
    if (mode === 'idle') return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMode('idle');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode]);

  const markSeen = (extra = {}) => {
    setHasSeenTour(true);
    writeGuidePrefs({ seen: true, ...extra });
  };

  const startTourAt = (index = 0) => {
    markSeen();
    scrolledForKeyRef.current = '';
    setStepIndex(index);
    setMode('tour');
  };

  const startExploreDashboard = () => {
    markSeen();
    scrolledForKeyRef.current = '';
    setMode('explore');
  };

  const skipOrFinishTour = (completed = false) => {
    markSeen(completed ? { completed: true } : { skipped: true });
    setMode('idle');
  };

  const stepText = activeStep ? activeStep[lang] || activeStep.en : null;

  return (
    <>
      {/* Spotlight Overlay & Animated Virtual Cursor (never blocks user clicks) */}
      {isSpotlightActive && spotlightRect && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none"
          style={{ pointerEvents: 'none' }}
        >
          <div
            className="fixed rounded-lg border-2 border-primary smart-guide-spotlight transition-all duration-300 ease-out pointer-events-none"
            style={{
              top: `${spotlightRect.top}px`,
              left: `${spotlightRect.left}px`,
              width: `${spotlightRect.width}px`,
              height: `${spotlightRect.height}px`,
              pointerEvents: 'none',
            }}
          />
        </div>
      )}

      {isSpotlightActive && cursorPos.visible && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 z-50 pointer-events-none transition-transform duration-500 ease-out"
          style={{
            transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
            pointerEvents: 'none',
          }}
        >
          <div className="relative flex items-center justify-center pointer-events-none">
            <span className="absolute w-9 h-9 -left-2 -top-2 rounded-full border-2 border-primary bg-primary/15 smart-guide-pointer-ring pointer-events-none" />
            <svg
              width="34"
              height="34"
              viewBox="0 0 32 32"
              fill="none"
              className="drop-shadow-md pointer-events-none"
            >
              <path
                d="M6 4L25 14.5L16.5 17.5L13.5 26L6 4Z"
                fill="#14532D"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </svg>
            <span className="ml-1 mt-4 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm shadow-sm whitespace-nowrap">
              {ui.fabLabel}
            </span>
          </div>
        </div>
      )}

      {/* First-Time Welcome Card */}
      {mode === 'welcome' && (
        <aside
          aria-label="AgriSmart Welcome Guide"
          className="fixed bottom-20 left-3 right-3 sm:left-auto sm:bottom-24 sm:right-6 z-50 sm:w-[370px] bg-surface border border-primary/40 rounded-lg shadow-xl p-5 flex flex-col gap-3.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">agriculture</span>
              </span>
              <h2 className="font-headline text-title-md text-on-surface">{ui.welcomeTitle}</h2>
            </div>
            <button
              type="button"
              onClick={() => skipOrFinishTour(false)}
              aria-label={ui.closeAria}
              className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
            </button>
          </div>

          <p className="font-body text-body-sm text-on-surface-variant">{ui.welcomeBody}</p>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => skipOrFinishTour(false)}
              className="px-3.5 py-2 min-h-[40px] rounded border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-low font-label text-label-md transition-colors duration-state-change"
            >
              {ui.welcomeSkip}
            </button>
            <button
              type="button"
              onClick={() => startTourAt(0)}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">play_arrow</span>
              <span>{ui.welcomeStart}</span>
            </button>
          </div>
        </aside>
      )}

      {/* Floating Menu (3 Options) */}
      {mode === 'menu' && (
        <aside
          aria-label="AgriSmart Smart Guide Menu"
          className="fixed bottom-20 left-3 right-3 sm:left-auto sm:bottom-24 sm:right-6 z-50 sm:w-[350px] bg-surface border border-outline-variant rounded-lg shadow-xl p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">agriculture</span>
              </span>
              <div>
                <h2 className="font-headline text-title-md text-on-surface leading-tight">{ui.menuTitle}</h2>
                <p className="font-body text-body-sm text-on-surface-variant">{ui.menuSub}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMode('idle')}
              aria-label={ui.closeAria}
              className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => startTourAt(0)}
              className="w-full text-left p-3 rounded-md border border-primary/30 bg-primary-container/50 hover:bg-primary-container transition-colors duration-state-change flex items-center gap-3"
            >
              <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">route</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-label text-label-lg text-on-surface">
                  {hasSeenTour ? ui.optionReplay : ui.optionTour}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">{ui.optionTourSub}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={startExploreDashboard}
              className="w-full text-left p-3 rounded-md border border-outline-variant bg-surface hover:border-primary hover:bg-surface-container-low transition-colors duration-state-change flex items-center gap-3"
            >
              <span className="w-9 h-9 rounded-full bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">dashboard</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-label text-label-lg text-on-surface">{ui.optionDashboard}</p>
                <p className="font-body text-body-sm text-on-surface-variant">{ui.optionDashboardSub}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMode('features')}
              className="w-full text-left p-3 rounded-md border border-outline-variant bg-surface hover:border-primary hover:bg-surface-container-low transition-colors duration-state-change flex items-center gap-3"
            >
              <span className="w-9 h-9 rounded-full bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">menu_book</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-label text-label-lg text-on-surface">{ui.optionFeatures}</p>
                <p className="font-body text-body-sm text-on-surface-variant">{ui.optionFeaturesSub}</p>
              </div>
            </button>
          </div>
        </aside>
      )}

      {/* Learn About Features Drawer */}
      {mode === 'features' && (
        <aside
          aria-label="Learn About AgriSmart Features"
          className="fixed bottom-20 left-3 right-3 sm:left-auto sm:bottom-24 sm:right-6 z-50 sm:w-[380px] max-h-[72vh] bg-surface border border-outline-variant rounded-lg shadow-xl p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant">
            <div>
              <h2 className="font-headline text-title-md text-on-surface">{ui.featuresTitle}</h2>
              <p className="font-body text-body-sm text-on-surface-variant">{ui.featuresHint}</p>
            </div>
            <button
              type="button"
              onClick={() => setMode('idle')}
              aria-label={ui.closeAria}
              className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container-low shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
            </button>
          </div>

          <div className="flex flex-col gap-1.5 overflow-y-auto scroll-touch pr-1">
            {SMART_GUIDE_STEPS.map((step, idx) => {
              const info = step[lang] || step.en;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => startTourAt(idx)}
                  className="w-full text-left p-2.5 rounded border border-outline-variant hover:border-primary hover:bg-surface-container-low transition-colors duration-state-change flex items-center gap-2.5"
                >
                  <span className="w-7 h-7 rounded bg-primary-container text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{step.icon}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-label text-label-md text-on-surface truncate">
                      {idx + 1}. {info.title}
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-primary text-[16px] shrink-0" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMode('menu')}
            className="w-full py-2 rounded border border-outline-variant bg-surface-container-low hover:bg-surface-container font-label text-label-md text-on-surface"
          >
            {ui.backToMenu}
          </button>
        </aside>
      )}

      {/* Explore Dashboard Spotlight Card */}
      {mode === 'explore' && (
        <section
          aria-label="Explore Dashboard Guide"
          className="fixed bottom-3 left-3 right-3 sm:left-auto sm:bottom-6 sm:right-6 z-50 sm:w-[400px] bg-surface border-2 border-primary rounded-lg shadow-xl p-5 flex flex-col gap-3.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-label-sm">
                {ui.optionDashboard}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMode('idle')}
              aria-label={ui.closeAria}
              className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-title-lg text-on-surface">{ui.dashboardHighlightTitle}</h2>
            <p className="font-body text-body-md text-on-surface-variant">{ui.dashboardHighlightBody}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant">
            <button
              type="button"
              onClick={() => setMode('menu')}
              className="px-3 py-2 min-h-[40px] rounded border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-low font-label text-label-md"
            >
              {ui.backToMenu}
            </button>
            <button
              type="button"
              onClick={() => startTourAt(0)}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md"
            >
              <span>{ui.dashboardNextTip}</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
            </button>
          </div>
        </section>
      )}

      {/* Active 13-Step Tour Control Card */}
      {mode === 'tour' && activeStep && stepText && (
        <section
          aria-label="AgriSmart Guided Tour"
          className="fixed bottom-3 left-3 right-3 sm:left-auto sm:bottom-6 sm:right-6 z-50 sm:w-[410px] bg-surface border-2 border-primary rounded-lg shadow-xl p-5 flex flex-col gap-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{activeStep.icon}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-label-sm tabular-nums">
                {ui.stepLabel(stepIndex + 1, SMART_GUIDE_STEPS.length)}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => skipOrFinishTour(false)}
                className="px-2.5 py-1 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-label text-label-sm"
              >
                {ui.skipBtn}
              </button>
              <button
                type="button"
                onClick={() => skipOrFinishTour(false)}
                aria-label={ui.closeAria}
                className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container-low"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
              </button>
            </div>
          </div>

          <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${((stepIndex + 1) / SMART_GUIDE_STEPS.length) * 100}%` }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-title-lg text-on-surface">{stepText.title}</h2>
            <p className="font-body text-body-md text-on-surface-variant">{stepText.description}</p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3.5 py-2 min-h-[42px] rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low disabled:opacity-45 font-label text-label-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              <span>{ui.backBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (stepIndex >= SMART_GUIDE_STEPS.length - 1) {
                  skipOrFinishTour(true);
                } else {
                  setStepIndex((i) => i + 1);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md transition-colors duration-state-change"
            >
              <span>{stepIndex >= SMART_GUIDE_STEPS.length - 1 ? ui.finishBtn : ui.nextBtn}</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {stepIndex >= SMART_GUIDE_STEPS.length - 1 ? 'check' : 'arrow_forward'}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Floating Guide Trigger Button (Bottom-Right) */}
      {mode !== 'tour' && mode !== 'explore' && (
        <button
          type="button"
          onClick={() => setMode((prev) => (prev === 'menu' ? 'idle' : 'menu'))}
          aria-label={ui.fabAria}
          aria-expanded={mode === 'menu' || mode === 'features'}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 inline-flex items-center gap-2 px-4 py-3 min-h-[48px] rounded-full bg-primary text-on-primary hover:bg-secondary shadow-lg border border-on-primary/20 font-label text-label-md transition-transform duration-state-change active:scale-95"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">agriculture</span>
          <span>{ui.fabLabel}</span>
        </button>
      )}
    </>
  );
}
