import { useRef, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { AppShell } from '../components/AppShell';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { db } from '../lib/firebase';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS_REGEX = /^[0-9+()\s-]{7,20}$/;

function validateContactForm({ fullName, email, phone, selectedListing, buyerName }) {
  const errors = {};
  const trimmedName = fullName.trim();
  const trimmedEmail = email.trim();
  const trimmedPhone = phone.trim();

  if (!trimmedName) {
    errors.fullName = 'Full name is required.';
  } else if (trimmedName.length < 2 || trimmedName.length > 120) {
    errors.fullName = 'Full name must be between 2 and 120 characters.';
  }

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length > 160) {
    errors.email = 'Please enter a valid email address (e.g. name@example.com).';
  }

  const digitCount = trimmedPhone.replace(/\D/g, '').length;
  if (!trimmedPhone) {
    errors.phone = 'Phone number is required.';
  } else if (!PHONE_CHARS_REGEX.test(trimmedPhone) || digitCount < 7 || digitCount > 15) {
    errors.phone = 'Please enter a valid phone number (7–15 digits, e.g. +91 98450 12345).';
  }

  if (!selectedListing.trim()) {
    errors.selectedListing = 'Please specify a listing or crop.';
  }

  if (!buyerName.trim()) {
    errors.buyerName = 'Buyer / Processor name is required.';
  }

  return errors;
}

export function FarmerBuyerConnect() {
  const { listings, addListing, inquiries, addInquiry, isOnline } = useApp();
  const contactFormRef = useRef(null);

  const [selectedListing, setSelectedListing] = useState('Tomato (Hybrid Grade-A) — Hubballi Rural');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [inquiryMsg, setInquiryMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // { type: 'success' | 'error', text: string }

  const [showNewListing, setShowNewListing] = useState(false);
  const [newCrop, setNewCrop] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newQty, setNewQty] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus(null);

    const errors = validateContactForm({
      fullName,
      email,
      phone,
      selectedListing,
      buyerName,
    });
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setSubmitStatus({
        type: 'error',
        text: 'Please correct the highlighted fields before submitting.',
      });
      return;
    }

    if (!isOnline) {
      setSubmitStatus({
        type: 'error',
        text: 'You are offline. Reconnect to the internet to submit your contact request to Cloud Firestore.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        crop: selectedListing.trim(),
        buyerName: buyerName.trim(),
        message: inquiryMsg.trim(),
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'contactRequests'), payload);

      addInquiry({
        buyer: payload.buyerName,
        details: `${payload.crop} • ${payload.message || 'Requested immediate pickup quote'}`,
        status: 'Submitted',
        tone: 'success',
      });

      setFullName('');
      setEmail('');
      setPhone('');
      setBuyerName('');
      setInquiryMsg('');
      setFieldErrors({});
      setSubmitStatus({
        type: 'success',
        text: `Contact request saved successfully (Ref: ${docRef.id}). Our FPO coordinator will reach out soon.`,
      });
    } catch (err) {
      setSubmitStatus({
        type: 'error',
        text:
          err?.code === 'permission-denied'
            ? 'Unable to submit request due to Firestore permission rules. Please check deployment.'
            : 'Could not save your contact request. Please check your connection and try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewListingSubmit = (e) => {
    e.preventDefault();
    if (!newCrop.trim() || !newQty.trim() || !newPrice.trim()) return;
    addListing({
      crop: newCrop.trim(),
      location: newLocation.trim() || 'Hubballi Rural • Navodaya FPO',
      badge: 'Verified Lot',
      badgeTone: 'success',
      qty: newQty.trim(),
      price: newPrice.trim(),
    });
    setNewCrop('');
    setNewLocation('');
    setNewQty('');
    setNewPrice('');
    setShowNewListing(false);
  };

  return (
    <AppShell>
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-headline-lg text-on-surface">Farmer-Buyer Connect</h1>
            <StatusPill tone="accent">Simulated Marketplace</StatusPill>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            Direct FPO and farmer produce listings matched with verified wholesaler and processor inquiries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewListing((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
          <span>{showNewListing ? 'Cancel Listing' : 'Post New Listing'}</span>
        </button>
      </section>

      {showNewListing && (
        <section className="bg-surface border border-primary/40 rounded-md p-6 shadow-sm">
          <h2 className="font-headline text-title-lg text-on-surface mb-4">Post Produce Lot</h2>
          <form className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end" onSubmit={handleNewListingSubmit}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">Crop &amp; Grade</span>
              <input
                type="text"
                required
                placeholder="e.g. Tomato (Hybrid)"
                value={newCrop}
                onChange={(e) => setNewCrop(e.target.value)}
                className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">Location / FPO</span>
              <input
                type="text"
                placeholder="e.g. Dharwad • Kisan FPO"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">Available Qty</span>
              <input
                type="text"
                required
                placeholder="e.g. 50 qtl"
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                className="rounded border border-outline-variant bg-background px-3 py-2 font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">Expected Price</span>
              <input
                type="text"
                required
                placeholder="e.g. ₹2,900/qtl"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="rounded border border-outline-variant bg-background px-3 py-2 font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg"
            >
              Publish Lot
            </button>
          </form>
        </section>
      )}

      {/* Farmer Product Listings */}
      <section aria-label="Farmer Product Listings" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
        {listings.map((lot) => (
          <article key={lot.id} className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
            <header className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-headline text-title-lg text-on-surface">{lot.crop}</h2>
                <p className="font-body text-body-sm text-on-surface-variant">{lot.location}</p>
              </div>
              <StatusPill tone={lot.badgeTone}>{lot.badge}</StatusPill>
            </header>

            <dl className="grid grid-cols-2 gap-3 py-3 border-y border-outline-variant">
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">Available Qty</dt>
                <dd className="font-mono text-mono-md text-on-surface tabular-nums">{lot.qty}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">Expected Price</dt>
                <dd className="font-mono text-mono-md text-primary tabular-nums">{lot.price}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => {
                setSelectedListing(`${lot.crop} — ${lot.location.split('•')[0].trim()}`);
                setSubmitStatus(null);
                contactFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md transition-colors duration-state-change"
            >
              <span>Send Contact Request</span>
            </button>
          </article>
        ))}
      </section>

      {/* Buyer Inquiries & Contact Request Workflow */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <article className="xl:col-span-7 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-on-surface">Active Buyer Inquiries</h2>
          <div className="divide-y divide-outline-variant">
            {inquiries.map((inq) => (
              <div key={inq.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-label text-label-lg text-on-surface">{inq.buyer}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">{inq.details}</p>
                </div>
                <StatusPill tone={inq.tone} className="self-start sm:self-auto">{inq.status}</StatusPill>
              </div>
            ))}
          </div>
        </article>

        <article
          ref={contactFormRef}
          className="xl:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4 scroll-mt-20"
        >
          <h2 className="font-headline text-title-lg text-on-surface">Contact Request</h2>
          <form className="flex flex-col gap-3.5" noValidate onSubmit={handleInquirySubmit}>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">
                Full Name <span className="text-error">*</span>
              </span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }));
                }}
                placeholder="e.g. Ramesh Gowda"
                aria-invalid={Boolean(fieldErrors.fullName)}
                className={`rounded border ${fieldErrors.fullName ? 'border-error' : 'border-outline-variant'} bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary`}
              />
              {fieldErrors.fullName && (
                <span className="font-body text-body-sm text-error">{fieldErrors.fullName}</span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">
                Email Address <span className="text-error">*</span>
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="e.g. ramesh@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
                className={`rounded border ${fieldErrors.email ? 'border-error' : 'border-outline-variant'} bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary`}
              />
              {fieldErrors.email && (
                <span className="font-body text-body-sm text-error">{fieldErrors.email}</span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">
                Phone Number <span className="text-error">*</span>
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                }}
                placeholder="e.g. +91 98450 12345"
                aria-invalid={Boolean(fieldErrors.phone)}
                className={`rounded border ${fieldErrors.phone ? 'border-error' : 'border-outline-variant'} bg-background px-3 py-2 font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary`}
              />
              {fieldErrors.phone && (
                <span className="font-body text-body-sm text-error">{fieldErrors.phone}</span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">
                Selected Listing / Crop <span className="text-error">*</span>
              </span>
              <input
                type="text"
                required
                value={selectedListing}
                onChange={(e) => {
                  setSelectedListing(e.target.value);
                  if (fieldErrors.selectedListing) setFieldErrors((p) => ({ ...p, selectedListing: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.selectedListing)}
                className={`rounded border ${fieldErrors.selectedListing ? 'border-error' : 'border-outline-variant'} bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary`}
              />
              {fieldErrors.selectedListing && (
                <span className="font-body text-body-sm text-error">{fieldErrors.selectedListing}</span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">
                Buyer / Processor Name <span className="text-error">*</span>
              </span>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => {
                  setBuyerName(e.target.value);
                  if (fieldErrors.buyerName) setFieldErrors((p) => ({ ...p, buyerName: undefined }));
                }}
                placeholder="e.g. Karnataka Fresh Foods"
                aria-invalid={Boolean(fieldErrors.buyerName)}
                className={`rounded border ${fieldErrors.buyerName ? 'border-error' : 'border-outline-variant'} bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary`}
              />
              {fieldErrors.buyerName && (
                <span className="font-body text-body-sm text-error">{fieldErrors.buyerName}</span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">Message &amp; Pickup Schedule</span>
              <textarea
                rows="3"
                value={inquiryMsg}
                onChange={(e) => setInquiryMsg(e.target.value)}
                placeholder="Enter quantity needed and preferred pickup date..."
                className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
            >
              <span>{isSubmitting ? 'Submitting...' : 'Send Contact Request'}</span>
            </button>

            {submitStatus && (
              <div
                role={submitStatus.type === 'error' ? 'alert' : 'status'}
                className={`p-3 rounded-md flex items-start gap-2 ${
                  submitStatus.type === 'error'
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">
                  {submitStatus.type === 'error' ? 'error' : 'check_circle'}
                </span>
                <span className="font-body text-body-sm">{submitStatus.text}</span>
              </div>
            )}
          </form>
        </article>
      </section>
    </AppShell>
  );
}
