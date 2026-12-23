import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  CheckCircle2,
  FileText,
  ShoppingBag,
  ShieldCheck,
  MapPin,
  Bike,
  Camera,
  ClipboardCheck,
  KeyRound,
  ChevronDown,
  ChevronUp,
  Trash2,
} from 'lucide-react';

const STAGES = [
  {
    title: 'Request sent to nearby shops',
    sub: 'Licensed pharmacies within 2–5 km are reviewing your order',
    Icon: Clock,
  },
  {
    title: 'Pharmacy accepted & bill verified',
    sub: 'Verified by pharmacist • retail bill approved before packing',
    Icon: ClipboardCheck,
  },
  {
    title: 'Pre-seal photo proof captured',
    sub: 'Checked & packed inside a tamper-proof sealed bag',
    Icon: Camera,
  },
  {
    title: 'Out for delivery (~30 mins)',
    sub: 'Local delivery rider is on the way to your location',
    Icon: Bike,
  },
  {
    title: 'Delivered',
    sub: 'Handed over after verifying your 4-digit delivery OTP',
    Icon: CheckCircle2,
  },
];

export default function OrdersPage({
  orders,
  onAdvanceStage,
  onClearOrders,
  onStartRx,
  onShopWellness,
  onBackHome,
}) {
  const [expandedId, setExpandedId] = useState(orders[0]?.id || null);

  const activeOrders = orders.filter((o) => (o.stage ?? 0) < STAGES.length - 1);
  const pastOrders = orders.filter((o) => (o.stage ?? 0) >= STAGES.length - 1);

  const renderOrderCard = (order, isPast = false) => {
    const stageIdx = Math.min(STAGES.length - 1, order.stage ?? 0);
    const currentStage = STAGES[stageIdx];
    const isDelivered = stageIdx === STAGES.length - 1;
    const isExpanded = expandedId === order.id;
    const otpCode = order.otp || '4829';
    const isRx = order.type === 'Prescription Order';

    return (
      <article
        key={order.id}
        className={`order-track-card ${isPast && !isExpanded ? 'compact-past' : ''}`}
      >
        {/* Summary header */}
        <button
          type="button"
          className="order-track-head"
          onClick={() => setExpandedId(isExpanded ? null : order.id)}
        >
          <span className={`order-type-icon ${isRx ? 'rx' : 'well'}`}>
            {isRx ? <FileText size={20} /> : <ShoppingBag size={20} />}
          </span>
          <div className="order-track-meta">
            <div className="order-track-row">
              <strong>{order.id}</strong>
              <span className={`order-status-pill ${isDelivered ? 'done' : 'live'}`}>
                {isDelivered ? 'Delivered' : 'Live'}
              </span>
            </div>
            <small className="order-track-sub">
              {order.type} · {order.scope}
            </small>
            {order.pharmacyName && (
              <small className="order-track-shop">
                {order.pharmacyName}
                {order.discountPct ? ` · ${order.discountPct}% OFF` : ''}
                {order.finalTotal ? ` · ₹${order.finalTotal}` : ''}
                {order.paymentMethod ? ` · ${order.paymentMethod}` : ''}
              </small>
            )}
            <small className="order-track-loc">
              <MapPin size={11} /> {order.location || 'Deoghar, Jharkhand'}
              {order.createdAt ? ` · ${order.createdAt}` : ''}
            </small>
          </div>
          <span className="order-chevron">
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </span>
        </button>

        {/* Hide bulky progress bar & banner for collapsed past orders */}
        {(!isPast || isExpanded) && (
          <>
            <div className={`order-stage-banner ${isDelivered ? 'done' : ''}`}>
              <currentStage.Icon size={17} />
              <div>
                <strong>{currentStage.title}</strong>
                <small>{currentStage.sub}</small>
              </div>
            </div>

            <div className="order-progress-track" aria-hidden="true">
              <div
                className="order-progress-fill"
                style={{ width: `${((stageIdx + 1) / STAGES.length) * 100}%` }}
              />
            </div>
          </>
        )}

        {/* Reveal 4-digit OTP when out for delivery */}
        {stageIdx === 3 && (
          <div className="order-otp-box">
            <KeyRound size={17} />
            <span>Share Delivery OTP with rider:</span>
            <strong>{otpCode}</strong>
          </div>
        )}

        {/* Expanded full timeline */}
        {isExpanded && (
          <div className="order-timeline-wrap">
            <ol className="order-timeline">
              {STAGES.map((st, idx) => {
                const done = idx < stageIdx;
                const active = idx === stageIdx;
                return (
                  <li
                    key={st.title}
                    className={`${done ? 'done' : ''} ${active ? 'active' : ''}`}
                  >
                    <span className="tl-dot" />
                    <div>
                      <strong>{st.title}</strong>
                      <small>{st.sub}</small>
                    </div>
                  </li>
                );
              })}
            </ol>

            {order.items?.length > 0 && (
              <div className="order-items-mini">
                <div className="rx-confirm-title">
                  {isRx ? 'Requested Particular Medicines' : 'Wellness Items'}
                </div>
                {order.items.map((item, i) => (
                  <div key={item.id || i} className="order-mini-row">
                    <span>{item.kind === 'strip' ? 'Strip photo' : item.name}</span>
                    <strong>
                      × {item.qty}
                      {item.price ? ` · ₹${item.price * item.qty}` : ''}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            <div className="sheet-privacy">
              <ShieldCheck size={15} />
              <span>
                {stageIdx === 0
                  ? 'Your phone & exact flat remain hidden until a pharmacy accepts.'
                  : 'Verified licensed pharmacy • Sealed tamper-proof bag delivery.'}
              </span>
            </div>
          </div>
        )}

        {/* Auto-advancing live indicator + manual skip */}
        {!isDelivered ? (
          <div className="order-demo-footer">
            <small className="order-auto-live">
              <i className="pf-dot pulse" /> Auto-updating live…
            </small>
            <button
              type="button"
              className="order-advance-btn"
              onClick={() => onAdvanceStage(order.id)}
            >
              Skip step <ArrowRight size={14} />
            </button>
          </div>
        ) : (
          isExpanded && (
            <div className="order-demo-footer done">
              <small>Order cycle completed • OTP verified</small>
              <span className="order-done-check">
                <CheckCircle2 size={14} /> Completed
              </span>
            </div>
          )
        )}
      </article>
    );
  };

  return (
    <section className="orders-page">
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
          <h1>Live Order</h1>
          <p>
            {activeOrders.length > 0
              ? `${activeOrders.length} active • ~30 mins`
              : 'No active orders'}
          </p>
        </div>
        {orders.length > 0 ? (
          <button
            type="button"
            className="orders-clear-btn"
            aria-label="Clear orders"
            title="Clear history"
            onClick={onClearOrders}
          >
            <Trash2 size={16} />
          </button>
        ) : (
          <span className="rx-header-spacer" aria-hidden="true" />
        )}
      </header>

      {activeOrders.length === 0 ? (
        <div className="orders-empty-card">
          <span className="orders-empty-icon">
            <ClipboardCheck size={32} />
          </span>
          <h2>No active order right now</h2>
          <p>
            Upload a prescription or order wellness essentials to track your live 30-minute
            delivery here.
          </p>
          <div className="orders-empty-actions">
            <button type="button" className="primary-button" onClick={onStartRx}>
              Upload Prescription <ArrowRight size={16} />
            </button>
            <button type="button" className="sheet-secondary-btn" onClick={onShopWellness}>
              Shop Wellness
            </button>
          </div>
        </div>
      ) : (
        <div className="orders-list">
          {activeOrders.map((order) => renderOrderCard(order, false))}
        </div>
      )}
    </section>
  );
}
