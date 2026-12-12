import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  RecaptchaVerifier,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  updateProfile,
} from 'firebase/auth';
import { OfflineBanner } from '../components/OfflineBanner';
import { useApp } from '../context/AppContext';
import { UI_TEXT } from '../data/translations';
import { auth, getFirebaseDiagnostics } from '../lib/firebase';
import { fetchUserProfile, saveUserProfile } from '../lib/userStore';

function logAndFormatAuthError(action, err) {
  const code = err?.code || 'unknown';
  const diag = getFirebaseDiagnostics();
  console.error(`[AgriSmart Auth] ${action} failed`, {
    code,
    message: err?.message,
    origin: typeof window !== 'undefined' ? window.location.origin : 'unknown',
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    ...diag,
  });

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials or create an account.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/invalid-phone-number':
      return 'Enter a valid phone number in international format (e.g. +919845012345).';
    case 'auth/invalid-verification-code':
      return 'Invalid OTP code. Please check the SMS code and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in provider is not enabled yet in Firebase Console Authentication settings.';
    case 'auth/unauthorized-domain':
      return `Current domain (${typeof window !== 'undefined' ? window.location.hostname : 'host'}) is not authorized in Firebase Authentication Settings. Open http://localhost:5175 or add this domain in Firebase Console.`;
    case 'auth/network-request-failed':
      return 'Could not reach Firebase Authentication (network-request-failed). Check your Wi-Fi/internet connection, disable VPN or strict tracking blockers for googleapis.com, or retry on http://localhost:5175.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
}

export function SignInPage() {
  const { language, toggleLanguage, settings, isOnline } = useApp();
  const t = UI_TEXT[language];
  const navigate = useNavigate();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [quickMethod, setQuickMethod] = useState(null); // null | 'otp'

  // Email Sign In state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showSignInPw, setShowSignInPw] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [resetSent, setResetSent] = useState(false);

  // Phone OTP state
  const [otpPhone, setOtpPhone] = useState('+91 ');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const recaptchaRef = useRef(null);

  // Create Account state
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Farmer');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showSignUpPw, setShowSignUpPw] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore cleanup error
        }
        recaptchaRef.current = null;
      }
    };
  }, []);

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!isOnline) {
      setErrorMsg('You are offline. Reconnect to the internet to sign in.');
      return;
    }
    if (!email.trim()) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    setIsSubmitting(true);
    try {
      await setPersistence(auth, keepSignedIn ? browserLocalPersistence : browserSessionPersistence);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      try {
        const existing = await fetchUserProfile(cred.user.uid);
        if (!existing) {
          await saveUserProfile(
            cred.user.uid,
            {
              ...settings,
              name: cred.user.displayName || settings.name,
              language,
            },
            'email'
          );
        }
      } catch (profileErr) {
        console.warn('[AgriSmart Auth] Signed in, but Firestore profile sync deferred:', profileErr);
      }
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(logAndFormatAuthError('signInWithEmailAndPassword', err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!isOnline) {
      setErrorMsg('You are offline. Reconnect to the internet to create an account.');
      return;
    }
    if (!fullName.trim() || !signUpEmail.trim()) {
      setErrorMsg('Please fill in your full name and email address.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg('Please create a password with at least 8 characters.');
      return;
    }
    setIsSubmitting(true);
    try {
      await setPersistence(auth, keepSignedIn ? browserLocalPersistence : browserSessionPersistence);
      const cred = await createUserWithEmailAndPassword(auth, signUpEmail.trim(), newPassword);
      await updateProfile(cred.user, { displayName: fullName.trim() });
      try {
        await saveUserProfile(
          cred.user.uid,
          {
            ...settings,
            name: fullName.trim(),
            role,
            language,
          },
          'signup'
        );
      } catch (profileErr) {
        console.warn('[AgriSmart Auth] Account created, but Firestore profile sync deferred:', profileErr);
      }
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(logAndFormatAuthError('createUserWithEmailAndPassword', err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg('');
    setResetSent(false);
    if (!isOnline) {
      setErrorMsg('You are offline. Reconnect to send a password reset email.');
      return;
    }
    if (!email.trim()) {
      setErrorMsg('Enter your email address above first to receive a password reset link.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSent(true);
    } catch (err) {
      setErrorMsg(logAndFormatAuthError('sendPasswordResetEmail', err));
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!isOnline) {
      setErrorMsg('You are offline. Reconnect to request an SMS OTP.');
      return;
    }
    const formatted = otpPhone.replace(/\s+/g, '');
    if (!formatted.startsWith('+') || formatted.length < 10) {
      setErrorMsg('Enter phone number with country code (e.g. +919845012345).');
      return;
    }
    setIsSubmitting(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
      }
      const result = await signInWithPhoneNumber(auth, formatted, recaptchaRef.current);
      setConfirmationResult(result);
    } catch (err) {
      setErrorMsg(logAndFormatAuthError('signInWithPhoneNumber', err));
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaRef.current = null;
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!isOnline) {
      setErrorMsg('You are offline. Reconnect to verify SMS OTP.');
      return;
    }
    if (!confirmationResult || otpCode.trim().length < 6) {
      setErrorMsg('Please enter the 6-digit SMS OTP code.');
      return;
    }
    setIsSubmitting(true);
    try {
      await setPersistence(auth, keepSignedIn ? browserLocalPersistence : browserSessionPersistence);
      const cred = await confirmationResult.confirm(otpCode.trim());
      try {
        const existing = await fetchUserProfile(cred.user.uid);
        if (!existing) {
          await saveUserProfile(
            cred.user.uid,
            {
              ...settings,
              name: cred.user.displayName || settings.name,
              language,
            },
            'phone'
          );
        }
      } catch (profileErr) {
        console.warn('[AgriSmart Auth] Phone OTP verified, but Firestore profile sync deferred:', profileErr);
      }
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(logAndFormatAuthError('confirmPhoneOtp', err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      {/* Minimal Top Utility Header */}
      <header className="h-16 bg-surface border-b border-outline-variant sticky top-0 z-20">
        <div className="max-w-[1280px] mx-auto h-full px-3 sm:px-4 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink">
            <img
              src="/images/agrismart-logo.jpg"
              alt="AgriSmart logo"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded object-cover border border-outline-variant bg-surface shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-md text-on-surface leading-none truncate">AgriSmart</span>
              <span className="hidden xs:inline font-label text-label-sm text-on-surface-variant truncate">{t.brandSub}</span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[40px] rounded-full bg-surface border border-outline-variant hover:bg-surface-container-low text-on-surface transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">translate</span>
              <span className="font-label text-label-sm sm:text-label-md">{t.langToggle}</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[40px] rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-md sm:text-label-lg transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
              <span className="hidden sm:inline">Back to Home</span>
              <span className="sm:hidden">Home</span>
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
                Sign in with Firebase Authentication to access live regional market prices, saved predictions, and personal activity history.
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
          <section aria-label="Account Authentication" className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-center gap-5 sm:gap-6">
            <div id="recaptcha-container" />
            {!isOnline && <OfflineBanner context="auth" />}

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
                    Enter your registered email and password, or sign in with your phone number.
                  </p>
                </div>

                <div className="flex flex-col gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">Email Address</span>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined text-outline text-[18px] absolute left-3 pointer-events-none" aria-hidden="true">person</span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. ramesh@example.com"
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
                    onClick={handleForgotPassword}
                    className="font-label text-label-md text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                {resetSent && (
                  <div role="status" className="p-3 rounded-md bg-accent-container text-on-accent-container flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">info</span>
                    <span className="font-body text-body-sm">Password reset link sent to {email}.</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>{isSubmitting ? 'Signing In...' : 'Sign In to Dashboard'}</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </button>

                <div className="flex items-center gap-3">
                  <span className="h-px flex-1 bg-outline-variant" />
                  <span className="font-label text-label-sm text-on-surface-variant">OR CONTINUE WITH</span>
                  <span className="h-px flex-1 bg-outline-variant" />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setQuickMethod('otp');
                    setConfirmationResult(null);
                    setErrorMsg('');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">sms</span>
                  <span>Sign In with Phone OTP</span>
                </button>
              </form>
            )}

            {mode === 'signin' && quickMethod === 'otp' && (
              <form onSubmit={confirmationResult ? handleVerifyOtp : handleSendOtp} className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-headline-md text-on-surface">Sign In with Phone Number</h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Verify your mobile number via Firebase SMS OTP.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMethod(null);
                      setConfirmationResult(null);
                      setErrorMsg('');
                    }}
                    className="font-label text-label-md text-primary hover:underline shrink-0"
                  >
                    Back to email
                  </button>
                </div>

                <div className="flex flex-col gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">Mobile Number (with country code)</span>
                    <input
                      type="tel"
                      value={otpPhone}
                      onChange={(e) => setOtpPhone(e.target.value)}
                      placeholder="+91 98450 12345"
                      disabled={Boolean(confirmationResult)}
                      className="w-full px-3 py-2.5 rounded border border-outline-variant bg-background font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>
                  {confirmationResult && (
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface">6-Digit SMS OTP</span>
                      <input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter 6-digit code"
                        className="w-full px-3 py-2.5 rounded border border-outline-variant bg-background font-mono text-mono-md text-on-surface tracking-widest focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </label>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>
                    {isSubmitting
                      ? 'Verifying...'
                      : confirmationResult
                      ? 'Verify OTP & Open Dashboard'
                      : 'Send SMS OTP'}
                  </span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </button>
              </form>
            )}

            {mode === 'signup' && (
              <form onSubmit={handleSignUpSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-headline-md text-on-surface">Create your AgriSmart account</h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Set up your profile to save predictions, market comparisons, and price alerts.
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
                      <option>Farmer</option>
                      <option>FPO Coordinator</option>
                      <option>Trader / Wholesaler</option>
                      <option>Food Processor</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="font-label text-label-md text-on-surface">Email Address</span>
                    <input
                      type="email"
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      placeholder="e.g. ramesh@example.com"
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
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>{isSubmitting ? 'Creating Account...' : 'Create Account & Enter Dashboard'}</span>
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
