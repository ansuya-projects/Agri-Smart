import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';

export function FarmerBuyerConnect() {
  const { listings, addListing, inquiries, addInquiry } = useApp();

  const [selectedListing, setSelectedListing] = useState('Tomato (Hybrid Grade-A) — Hubballi Rural');
  const [buyerName, setBuyerName] = useState('');
  const [inquiryMsg, setInquiryMsg] = useState('');
  const [inquirySent, setInquirySent] = useState(false);

  const [showNewListing, setShowNewListing] = useState(false);
  const [newCrop, setNewCrop] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newQty, setNewQty] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const handleInquirySubmit = (e) => {
    e.preventDefault();
    if (!buyerName.trim()) return;
    addInquiry({
      buyer: buyerName.trim(),
      details: `${selectedListing} • ${inquiryMsg.trim() || 'Requested immediate pickup quote'}`,
      status: 'New Inquiry',
      tone: 'accent',
    });
    setBuyerName('');
    setInquiryMsg('');
    setInquirySent(true);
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
                setInquirySent(false);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md transition-colors duration-state-change"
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

        <article className="xl:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-on-surface">Simulated Contact Request</h2>
          <form className="flex flex-col gap-3.5" onSubmit={handleInquirySubmit}>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">Selected Listing / Crop</span>
              <input
                type="text"
                value={selectedListing}
                onChange={(e) => setSelectedListing(e.target.value)}
                className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">Buyer / Processor Name</span>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="e.g. Karnataka Fresh Foods"
                className="rounded border border-outline-variant bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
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
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change"
            >
              <span>Send Inquiry (Simulated)</span>
            </button>
            {inquirySent && (
              <p className="font-label text-label-md text-success">
                Simulated inquiry sent to FPO coordinator and added to Active Buyer Inquiries.
              </p>
            )}
          </form>
        </article>
      </section>
    </AppShell>
  );
}
