import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Smartphone,
  CreditCard,
  Banknote,
  ShieldCheck,
  Store,
  Lock,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'Other UPI ID'];

export default function PaymentPage({
  order,
  pharmacy,
  onBack,
  onCompletePayment,
}) {
  const [method, setMethod] = useState('UPI'); // 'UPI' | 'Card' | 'Cash on Delivery'
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (!pharmacy) return null;

  const formatCardNum = (val) =>
    val
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(\d{4})(?=\d)/g, '$1 ');

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const canPay = (() => {
    if (method === 'UPI') {
      return upiApp !== 'Other UPI ID' || upiId.includes('@');
    }
    if (method === 'Card') {
      return (
        cardNumber.replace(/\s/g, '').length === 16 &&
        cardExpiry.length === 5 &&
        cardCvv.length >= 3
      );
    }
    return true;
  })();

  const handlePay = () => {
    if (!canPay || processing) return;
    setProcessing(true);
    const label =
      method === 'UPI'
        ? `UPI (${upiApp === 'Other UPI ID' ? upiId.trim() : upiApp})`
        : method;
    setTimeout(() => {
      onCompletePayment(label);
    }, 650);
  };

  return (
    <section className="pay-page">
      <header className="rx-header">
        <button
          type="button"
          className="rx-back-btn"
          onClick={onBack}
          aria-label="Back to order details"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="rx-header-text">
          <h1>Payment</h1>
          <p>
            <Store size={12} /> {pharmacy.name} · ~{pharmacy.etaMins} mins
          </p>
        </div>
        <span className="rx-header-spacer" aria-hidden="true" />
      </header>

      {/* Payable total banner */}
      <div className="pay-total-banner">
        <div>
          <small>Total Payable ({order?.id})</small>
          <strong>₹{pharmacy.finalTotal}</strong>
        </div>
        <div className="pay-save-pill">
          <Sparkles size={13} /> Saved ₹{pharmacy.discountAmt} ({pharmacy.discountPct}% OFF)
        </div>
      </div>

      {/* UPI OPTION */}
      <div className={`pay-card ${method === 'UPI' ? 'active' : ''}`}>
        <button
          type="button"
          className="pay-card-head"
          onClick={() => setMethod('UPI')}
        >
          <span className="pay-card-icon green">
            <Smartphone size={20} />
          </span>
          <div className="pay-card-copy">
            <strong>UPI</strong>
            <small>Pay instantly via GPay, PhonePe, Paytm or UPI ID</small>
          </div>
          <span className="rx-radio" aria-hidden="true" />
        </button>

        {method === 'UPI' && (
          <div className="pay-card-body">
            <div className="pay-upi-grid">
              {UPI_APPS.map((app) => (
                <button
                  key={app}
                  type="button"
                  className={upiApp === app ? 'active' : ''}
                  onClick={() => setUpiApp(app)}
                >
                  {upiApp === app && <CheckCircle2 size={13} />}
                  <span>{app}</span>
                </button>
              ))}
            </div>
            {upiApp === 'Other UPI ID' && (
              <input
                type="text"
                className="sheet-input"
                placeholder="Enter UPI ID (e.g. name@okaxis)"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            )}
          </div>
        )}
      </div>

      {/* CARD OPTION */}
      <div className={`pay-card ${method === 'Card' ? 'active' : ''}`}>
        <button
          type="button"
          className="pay-card-head"
          onClick={() => setMethod('Card')}
        >
          <span className="pay-card-icon blue">
            <CreditCard size={20} />
          </span>
          <div className="pay-card-copy">
            <strong>Debit / Credit Card</strong>
            <small>Visa, Mastercard or RuPay cards</small>
          </div>
          <span className="rx-radio" aria-hidden="true" />
        </button>

        {method === 'Card' && (
          <div className="pay-card-body">
            <input
              type="text"
              inputMode="numeric"
              className="sheet-input"
              placeholder="Card Number (0000 0000 0000 0000)"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardNum(e.target.value))}
            />
            <div className="pay-card-split">
              <input
                type="text"
                inputMode="numeric"
                className="sheet-input"
                placeholder="MM/YY"
                value={cardExpiry}
                onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
              />
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                className="sheet-input"
                placeholder="CVV"
                value={cardCvv}
                onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
              />
            </div>
            <small className="pay-demo-note">
              Demo preview only — do not enter real card details.
            </small>
          </div>
        )}
      </div>

      {/* CASH ON DELIVERY */}
      <div className={`pay-card ${method === 'Cash on Delivery' ? 'active' : ''}`}>
        <button
          type="button"
          className="pay-card-head"
          onClick={() => setMethod('Cash on Delivery')}
        >
          <span className="pay-card-icon amber">
            <Banknote size={20} />
          </span>
          <div className="pay-card-copy">
            <strong>Cash on Delivery</strong>
            <small>Pay cash or scan rider&apos;s UPI QR at your doorstep</small>
          </div>
          <span className="rx-radio" aria-hidden="true" />
        </button>
      </div>

      <div className="sheet-privacy">
        <ShieldCheck size={16} />
        <span>
          <Lock size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} />
          Demo preview — no real charge is made. Your phone &amp; flat are shared only with{' '}
          <strong>{pharmacy.name}</strong> after confirmation.
        </span>
      </div>

      {/* Sticky Bottom Pay Button */}
      <div className="rx-sticky-bar">
        <button
          type="button"
          className="primary-button rx-submit-btn"
          disabled={!canPay || processing}
          onClick={handlePay}
        >
          {processing
            ? 'Confirming order…'
            : method === 'Cash on Delivery'
            ? `Place Order (COD) · ₹${pharmacy.finalTotal}`
            : `Pay ₹${pharmacy.finalTotal}`}
          {!processing && <ArrowRight size={18} />}
        </button>
      </div>
    </section>
  );
}
