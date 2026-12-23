import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  Store,
  MapPin,
  ShieldCheck,
  Star,
  Sparkles,
  CreditCard,
  KeyRound,
  FileText,
} from 'lucide-react';

export default function OrderDeliveredPage({ order, onBackHome, onOrderAgain }) {
  const [rating, setRating] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (!order) return null;

  return (
    <section className="delivered-page">
      <div className="delivered-card">
        <div className="delivered-burst" aria-hidden="true">
          <Sparkles size={18} className="sp-1" />
          <Sparkles size={15} className="sp-2" />
          <div className="delivered-check-ring">
            <CheckCircle2 size={46} strokeWidth={2.2} />
          </div>
        </div>

        <h1>Medicines Delivered!</h1>
        <p className="delivered-sub">
          Your sealed tamper-proof bag has been handed over safely after 4-digit OTP verification.
        </p>

        <div className="delivered-meta-pill">
          <KeyRound size={14} /> OTP Verified · {order.otp || '4829'}
        </div>

        {/* Summary details */}
        <div className="delivered-summary">
          <div className="del-row">
            <span>
              <FileText size={14} /> Order ID
            </span>
            <strong>{order.id}</strong>
          </div>
          {order.pharmacyName && (
            <div className="del-row">
              <span>
                <Store size={14} /> Pharmacy
              </span>
              <strong>{order.pharmacyName}</strong>
            </div>
          )}
          <div className="del-row">
            <span>
              <MapPin size={14} /> Delivered to
            </span>
            <strong>{order.location || 'Deoghar, Jharkhand'}</strong>
          </div>
          {order.paymentMethod && (
            <div className="del-row">
              <span>
                <CreditCard size={14} /> Payment
              </span>
              <strong>{order.paymentMethod}</strong>
            </div>
          )}
          {order.finalTotal != null && (
            <div className="del-row total">
              <span>Total Paid</span>
              <strong>
                ₹{order.finalTotal}
                {order.discountPct ? ` (${order.discountPct}% OFF)` : ''}
              </strong>
            </div>
          )}
        </div>

        {/* 5-star feedback */}
        <div className="delivered-rate-box">
          <strong>
            {rating > 0
              ? `Thanks for rating ${rating}/5! 💚`
              : 'How was your 30-min delivery?'}
          </strong>
          <div className="delivered-stars" role="radiogroup" aria-label="Rate your delivery">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                aria-label={`Rate ${num} stars`}
                onClick={() => setRating(num)}
                className={num <= rating ? 'lit' : ''}
              >
                <Star
                  size={28}
                  fill={num <= rating ? '#f59e0b' : 'none'}
                  color={num <= rating ? '#f59e0b' : '#cbd6dc'}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="sheet-privacy">
          <ShieldCheck size={16} />
          <span>
            100% genuine medicines from a Drug License (Form 20/21) verified local pharmacy.
          </span>
        </div>

        <div className="delivered-actions">
          <button type="button" className="sheet-secondary-btn" onClick={onOrderAgain}>
            Order Again
          </button>
          <button type="button" className="primary-button" onClick={onBackHome}>
            Back to Home <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
