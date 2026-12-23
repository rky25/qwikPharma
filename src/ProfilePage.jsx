import React, { useState } from 'react';
import {
  ArrowLeft,
  UserRound,
  MapPin,
  ClipboardList,
  FileText,
  ShieldCheck,
  Store,
  ChevronRight,
  HelpCircle,
  Pencil,
  Check,
  Phone,
} from 'lucide-react';

const PROFILE_KEY = 'qwikpharma_profile_v1';

function readProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : { name: '', phone: '' };
  } catch {
    return { name: '', phone: '' };
  }
}

export default function ProfilePage({
  activeAddressLabel,
  orderCount,
  onOpenLocation,
  onOpenOrders,
  onStartRx,
  onBackHome,
  onToast,
}) {
  const [profile, setProfile] = useState(() => readProfile());
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name || '');
  const [draftPhone, setDraftPhone] = useState(profile.phone || '');
  const [showSafety, setShowSafety] = useState(false);
  const [showPartner, setShowPartner] = useState(false);

  const saveProfile = (e) => {
    e.preventDefault();
    const next = {
      name: draftName.trim(),
      phone: draftPhone.replace(/\D/g, '').slice(0, 10),
    };
    setProfile(next);
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setEditing(false);
    onToast?.('Profile saved');
  };

  const savedCount = (() => {
    try {
      const raw = localStorage.getItem('qwikpharma_saved_addresses_v1');
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.length : 0;
    } catch {
      return 0;
    }
  })();

  return (
    <section className="profile-page">
      <header className="rx-header">
        <button
          type="button"
          className="rx-back-btn"
          onClick={onBackHome}
          aria-label="Back to home"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="rx-header-text">
          <h1>Profile</h1>
          <p>Account &amp; delivery preferences</p>
        </div>
        <span className="rx-header-spacer" aria-hidden="true" />
      </header>

      {/* Account Card */}
      <div className="profile-hero-card">
        <div className="profile-avatar">
          <UserRound size={28} />
        </div>
        <div className="profile-meta">
          <strong>{profile.name || 'Guest Customer'}</strong>
          <small>
            {profile.phone ? `+91 ${profile.phone}` : 'Add your name & mobile for quick orders'}
          </small>
        </div>
        <button
          type="button"
          className="profile-edit-btn"
          onClick={() => {
            setDraftName(profile.name || '');
            setDraftPhone(profile.phone || '');
            setEditing((v) => !v);
          }}
        >
          <Pencil size={14} /> {editing ? 'Cancel' : 'Edit'}
        </button>
      </div>

      {editing && (
        <form className="rx-card" onSubmit={saveProfile}>
          <div className="sheet-field">
            <label className="field-label" htmlFor="prof-name">
              Your name
            </label>
            <input
              id="prof-name"
              type="text"
              className="sheet-input"
              placeholder="e.g. Rajesh Kumar"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
            />
          </div>
          <div className="sheet-field">
            <label className="field-label" htmlFor="prof-phone">
              Mobile number (10 digits)
            </label>
            <input
              id="prof-phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              className="sheet-input"
              placeholder="e.g. 9876543210"
              value={draftPhone}
              onChange={(e) => setDraftPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>
          <button type="submit" className="primary-button loc-confirm-btn">
            <Check size={16} /> Save Profile
          </button>
        </form>
      )}

      {/* Quick Stats */}
      <div className="profile-stats">
        <button type="button" onClick={onOpenOrders}>
          <strong>{orderCount}</strong>
          <span>Orders</span>
        </button>
        <button type="button" onClick={onOpenLocation}>
          <strong>{savedCount || 1}</strong>
          <span>Saved Addresses</span>
        </button>
      </div>

      {/* Menu rows */}
      <div className="profile-menu">
        <button type="button" className="profile-row" onClick={onOpenLocation}>
          <span className="p-icon green">
            <MapPin size={19} />
          </span>
          <div>
            <strong>Delivery Addresses</strong>
            <small>{activeAddressLabel}</small>
          </div>
          <ChevronRight size={18} className="p-arrow" />
        </button>

        <button type="button" className="profile-row" onClick={onOpenOrders}>
          <span className="p-icon blue">
            <ClipboardList size={19} />
          </span>
          <div>
            <strong>My Orders &amp; Live Tracker</strong>
            <small>{orderCount ? `${orderCount} order(s) tracked` : 'No orders placed yet'}</small>
          </div>
          <ChevronRight size={18} className="p-arrow" />
        </button>

        <button type="button" className="profile-row" onClick={onStartRx}>
          <span className="p-icon green">
            <FileText size={19} />
          </span>
          <div>
            <strong>Upload Prescription</strong>
            <small>Order all or specific Rx medicines</small>
          </div>
          <ChevronRight size={18} className="p-arrow" />
        </button>

        <button
          type="button"
          className="profile-row"
          onClick={() => setShowSafety((v) => !v)}
        >
          <span className="p-icon amber">
            <ShieldCheck size={19} />
          </span>
          <div>
            <strong>Privacy &amp; Safety Rules</strong>
            <small>Form 20/21 KYC • No Schedule X drugs</small>
          </div>
          <ChevronRight size={18} className="p-arrow" />
        </button>

        {showSafety && (
          <div className="profile-info-panel">
            <ul>
              <li>Your phone number &amp; exact flat stay hidden until a pharmacy accepts.</li>
              <li>Only Drug License (Form 20/21) verified local medical shops fulfill orders.</li>
              <li>Pharmacist verifies every prescription &amp; bill before packing.</li>
              <li>Medicines are delivered in a sealed tamper-proof bag with 4-digit OTP.</li>
              <li>No Schedule X or restricted drugs are delivered.</li>
            </ul>
          </div>
        )}

        <button
          type="button"
          className="profile-row"
          onClick={() => setShowPartner((v) => !v)}
        >
          <span className="p-icon purple">
            <Store size={19} />
          </span>
          <div>
            <strong>For Local Medical Shops</strong>
            <small>Partner with QwikPharma in Deoghar</small>
          </div>
          <ChevronRight size={18} className="p-arrow" />
        </button>

        {showPartner && (
          <div className="profile-info-panel">
            <p>
              Own a licensed pharmacy within Deoghar? Receive nearby prescription orders within
              2–5 km with zero dark-store inventory cost. Keep your valid Form 20/21 Drug License
              ready for onboarding.
            </p>
            <button
              type="button"
              className="profile-partner-btn"
              onClick={() => onToast?.('Pharmacy partner form coming soon!')}
            >
              <Phone size={14} /> Request Onboarding Callback
            </button>
          </div>
        )}

        <button
          type="button"
          className="profile-row"
          onClick={() => onToast?.('Support desk will be live on launch!')}
        >
          <span className="p-icon slate">
            <HelpCircle size={19} />
          </span>
          <div>
            <strong>Help &amp; Support</strong>
            <small>QwikPharma Deoghar Pilot • MVP Preview</small>
          </div>
          <ChevronRight size={18} className="p-arrow" />
        </button>
      </div>
    </section>
  );
}
