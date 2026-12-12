import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UI_TEXT } from '../data/translations';

export function SignInPage() {
  const { language, toggleLanguage, signIn } = useApp();
  const t = UI_TEXT[language];
  const navigate = useNavigate();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [quickMethod, setQuickMethod] = useState(null); // null | 'otp' | 'fpo'

  // Sign In state
  const [identifier, setIdentifier] = useState('ramesh.gowda@agrismart.in');
  const [password, setPassword] = useState('AgriSmart2026');
  const [showSignInPw, setShowSignInPw] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [resetSent, setResetSent] = useState(false);

  // Quick method state
  const [otpPhone, setOtpPhone] = useState('+91 98450 12345');
  const [otpCode, setOtpCode] = useState('482910');
  const [fpoId, setFpoId] = useState('FPO-KA-HBL-2048');

  // Create Account state
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Farmer / Grower');
  const [contact, setContact] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showSignUpPw, setShowSignUpPw] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!identifier.trim()) {
      setErrorMsg('Please enter your registered email or mobile number.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    signIn({ identifier: identifier.trim(), method: 'password' });
    navigate('/dashboard');
  };

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName.trim() || !contact.trim()) {
      setErrorMsg('Please fill in your full name and mobile number or email.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg('Please create a password with at least 8 characters.');
      return;
    }
    signIn({
      identifier: contact.trim(),
      name: fullName.trim(),
      role: role === 'Farmer / Grower' ? 'Farmer' : role,
      method: 'signup',
    });
    navigate('/dashboard');
  };

  const handleQuickAuth = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (quickMethod === 'otp') {
      if (!otpPhone.trim() || otpCode.trim().length < 4) {
        setErrorMsg('Enter your mobile number and 6-digit OTP.');
        return;
      }
      signIn({ identifier: otpPhone.trim(), method: 'otp' });
      navigate('/dashboard');
    } else if (quickMethod === 'fpo') {
      if (!fpoId.trim()) {
        setErrorMsg('Enter a valid FPO Member ID.');
        return;
      }
      signIn({ identifier: fpoId.trim(), role: 'FPO Coordinator', method: 'fpo' });
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      {/* Minimal Top Utility Header */}
      <header className="h-16 bg-surface border-b border-outline-variant sticky top-0 z-20">
        <div className="max-w-[1280px] mx-auto h-full px-4 lg:px-8 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">eco</span>
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-on-surface leading-none">AgriSmart</span>
              <span className="font-label text-label-sm text-on-surface-variant">{t.brandSub}</span>
            </div>
          </Link>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-outline-variant hover:bg-surface-container-low text-on-surface transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">translate</span>
              <span className="font-label text-label-md">{t.langToggle}</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Centered Split Auth Layout */}
      <main className="flex-1 flex items-center justify-center p-4 lg:p-8">
        <div className="max-w-[1080px] w-full grid grid-cols-1 lg:grid-cols-12 bg-surface border border-outline-variant rounded-lg overflow-hidden shadow-sm">
          {/* Left Brand & Value Proposition Panel */}
          <section
            aria-label="AgriSmart Overview"
            className="lg:col-span-5 relative overflow-hidden bg-primary text-on-primary p-6 sm:p-8 flex flex-col justify-between gap-8"
          >
            <img
              src="/images/hero_agri_fields.jpg"
              alt="Sunlit agricultural fields in Karnataka"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-primary/85" />

            <div className="relative z-10 flex flex-col gap-4">
              <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-surface text-primary font-label text-label-md">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">verified</span>
                FPO &amp; Grower Portal
              </span>
              <h1 className="font-headline text-headline-lg text-on-primary text-balance">
                {t.landing.heroTitle}
              </h1>
              <p className="font-body text-body-md text-primary-container text-pretty">
                Sign in to access live regional market prices, 7-day AI crop forecasts, and net-revenue routing after transport costs.
              </p>
            </div>

            <div className="relative z-10 flex flex-col gap-3 pt-4 border-t border-on-primary/20">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-primary-container">Markets Monitored</span>
                <span className="font-mono text-mono-md text-on-primary tabular-nums">48+ Yards</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-primary-container">AI Forecast Horizon</span>
                <span className="font-mono text-mono-md text-on-primary tabular-nums">7 Days (XGBoost)</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-primary-container">Avg Net Revenue Uplift</span>
                <span className="font-mono text-mono-md text-on-primary tabular-nums">+14.8%</span>
              </div>
            </div>
          </section>

          {/* Right Auth Form Panel */}
          <section aria-label="Account Authentication" className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center gap-6">
            {/* Mode Switcher Tabs */}
            <div role="tablist" aria-label="Authentication Mode" className="grid grid-cols-2 gap-2 p-1 rounded-md bg-surface-container-low border border-outline-variant">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => {
                  setMode('signin');
                  setQuickMethod(null);
                  setErrorMsg('');
                }}
                className={
                  mode === 'signin'
                    ? 'py-2 px-3 rounded bg-surface text-on-surface shadow-sm font-label text-label-lg transition-colors duration-state-change'
                    : 'py-2 px-3 rounded text-on-surface-variant hover:text-on-surface font-label text-label-lg transition-colors duration-state-change'
                }
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => {
                  setMode('signup');
                  setQuickMethod(null);
                  setErrorMsg('');
                }}
                className={
                  mode === 'signup'
                    ? 'py-2 px-3 rounded bg-surface text-on-surface shadow-sm font-label text-label-lg transition-colors duration-state-change'
                    : 'py-2 px-3 rounded text-on-surface-variant hover:text-on-surface font-label text-label-lg transition-colors duration-state-change'
                }
              >
                Create Account
              </button>
            </div>

            {errorMsg && (
              <div role="alert" className="p-3 rounded-md bg-error-container text-on-error-container flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">error</span>
                <span className="font-body text-body-sm">{errorMsg}</span>
              </div>
            )}

            {mode === 'signin' && !quickMethod && (
              <form onSubmit={handleSignInSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-headline-md text-on-surface">Welcome back to AgriSmart</h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Enter your registered mobile number or email to open your dashboard.
                  </p>
                </div>

                <div className="flex flex-col gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">Email or Mobile Number</span>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined text-outline text-[18px] absolute left-3 pointer-events-none" aria-hidden="true">person</span>
                      <input
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="e.g. +91 98450 11234 or email"
                        required
                        className="w-full pl-9 pr-3 py-2.5 rounded border border-outline-variant bg-background text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">Password</span>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined text-outline text-[18px] absolute left-3 pointer-events-none" aria-hidden="true">lock</span>
                      <input
                        type={showSignInPw ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                        className="w-full pl-9 pr-10 py-2.5 rounded border border-outline-variant bg-background text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignInPw((v) => !v)}
                        aria-label="Show or hide password"
                        className="absolute right-2.5 p-1 text-on-surface-variant hover:text-on-surface"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          {showSignInPw ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={keepSignedIn}
                      onChange={(e) => setKeepSignedIn(e.target.checked)}
                      className="rounded border-outline text-primary focus:ring-primary"
                    />
                    <span className="font-body text-body-sm text-on-surface-variant">Keep me signed in on this device</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setResetSent(true)}
                    className="font-label text-label-md text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                {resetSent && (
                  <div role="status" className="p-3 rounded-md bg-accent-container text-on-accent-container flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">info</span>
                    <span className="font-body text-body-sm">Password reset OTP is sent to your registered mobile number.</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>Sign In to Dashboard</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </button>

                <div className="flex items-center gap-3">
                  <span className="h-px flex-1 bg-outline-variant" />
                  <span className="font-label text-label-sm text-on-surface-variant">OR CONTINUE WITH</span>
                  <span className="h-px flex-1 bg-outline-variant" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMethod('otp');
                      setErrorMsg('');
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">sms</span>
                    <span>Mobile OTP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMethod('fpo');
                      setErrorMsg('');
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">badge</span>
                    <span>FPO Member ID</span>
                  </button>
                </div>
              </form>
            )}

            {mode === 'signin' && quickMethod && (
              <form onSubmit={handleQuickAuth} className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-headline-md text-on-surface">
                      {quickMethod === 'otp' ? 'Sign In with Mobile OTP' : 'Sign In with FPO Member ID'}
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {quickMethod === 'otp'
                        ? 'Verify your registered Karnataka grower mobile number.'
                        : 'Enter your Navodaya / APMC FPO member credential.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMethod(null);
                      setErrorMsg('');
                    }}
                    className="font-label text-label-md text-primary hover:underline shrink-0"
                  >
                    Back to password
                  </button>
                </div>

                {quickMethod === 'otp' ? (
                  <div className="flex flex-col gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface">Mobile Number</span>
                      <input
                        type="tel"
                        value={otpPhone}
                        onChange={(e) => setOtpPhone(e.target.value)}
                        className="w-full px-3 py-2.5 rounded border border-outline-variant bg-background font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface">6-Digit OTP (Demo prefilled)</span>
                      <input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="w-full px-3 py-2.5 rounded border border-outline-variant bg-background font-mono text-mono-md text-on-surface tracking-widest focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </label>
                  </div>
                ) : (
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">FPO Member ID</span>
                    <input
                      type="text"
                      value={fpoId}
                      onChange={(e) => setFpoId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded border border-outline-variant bg-background font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>Verify &amp; Open Dashboard</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </button>
              </form>
            )}

            {mode === 'signup' && (
              <form onSubmit={handleSignUpSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-headline-md text-on-surface">Create your AgriSmart account</h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Set up your profile to track mandi arrivals and receive price alerts.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">Full Name</span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ramesh Gowda"
                      required
                      className="w-full px-3 py-2.5 rounded border border-outline-variant bg-background text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">Account Role</span>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3 py-2.5 rounded border border-outline-variant bg-background text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      <option>Farmer / Grower</option>
                      <option>FPO Coordinator</option>
                      <option>Trader / Wholesaler</option>
                      <option>Food Processor</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="font-label text-label-md text-on-surface">Mobile Number or Email</span>
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="e.g. +91 98450 11234"
                      required
                      className="w-full px-3 py-2.5 rounded border border-outline-variant bg-background text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="font-label text-label-md text-on-surface">Create Password</span>
                    <div className="relative flex items-center">
                      <input
                        type={showSignUpPw ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        required
                        className="w-full pl-3 pr-10 py-2.5 rounded border border-outline-variant bg-background text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignUpPw((v) => !v)}
                        aria-label="Show or hide password"
                        className="absolute right-2.5 p-1 text-on-surface-variant hover:text-on-surface"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          {showSignUpPw ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>Create Account &amp; Enter Dashboard</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </button>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
