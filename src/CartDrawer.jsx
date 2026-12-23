import React, { useEffect, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  MapPin,
  ArrowRight,
  ShoppingBag,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react';

export default function CartDrawer({
  isOpen,
  cart,
  locationLabel,
  onChangeLocation,
  onUpdateQty,
  onRemove,
  onPlaceOrder,
  onClose,
}) {
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (isOpen) setPlacedOrder(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const itemCount = cart.reduce((sum, x) => sum + x.qty, 0);
  const mrpTotal = cart.reduce((sum, x) => sum + (x.old || x.price) * x.qty, 0);
  const subtotal = cart.reduce((sum, x) => sum + x.price * x.qty, 0);
  const savings = Math.max(0, mrpTotal - subtotal);

  const handleCheckout = () => {
    if (!cart.length) return;
    const order = {
      id: `QP-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'Wellness Order',
      scope: `${itemCount} item${itemCount > 1 ? 's' : ''} (No Rx)`,
      items: cart.map((c) => ({ ...c })),
      total: subtotal,
      savings,
      location: locationLabel,
      status: 'Notifying pharmacies (2–5 km)',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setPlacedOrder(order);
    onPlaceOrder?.(order);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="cart-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" aria-hidden="true" />

        <div className="sheet-header">
          <span className="sheet-header-spacer" aria-hidden="true" />
          <div className="sheet-title-wrap">
            <h3>{placedOrder ? 'Order Sent' : `Your Cart (${itemCount})`}</h3>
            {!placedOrder && (
              <p className="sheet-loc">
                <Clock size={12} /> Delivery in ~30 mins
              </p>
            )}
          </div>
          <button
            type="button"
            className="sheet-icon-btn"
            aria-label="Close cart"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {/* CONFIRMATION STATE */}
        {placedOrder ? (
          <div className="cart-success">
            <div className="success-badge">
              <CheckCircle2 size={38} />
            </div>
            <h4>Wellness order sent!</h4>
            <p className="success-sub">
              Nearby licensed pharmacies around <strong>{placedOrder.location}</strong> are
              confirming stock for ~30 min delivery.
            </p>

            <div className="order-summary-card">
              <div>
                <span>Order ID</span>
                <strong>{placedOrder.id}</strong>
              </div>
              <div>
                <span>Items</span>
                <strong>{placedOrder.scope}</strong>
              </div>
              <div>
                <span>Estimated Total</span>
                <strong>₹{placedOrder.total}</strong>
              </div>
              {placedOrder.savings > 0 && (
                <div>
                  <span>Total Savings</span>
                  <strong className="cart-save-text">₹{placedOrder.savings} saved</strong>
                </div>
              )}
            </div>

            <div className="rx-eta-pill">
              <Clock size={14} />
              <span>Track live status inside Orders tab</span>
            </div>

            <button
              type="button"
              className="primary-button cart-cta-btn"
              onClick={onClose}
            >
              Done <ArrowRight size={17} />
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty-icon">
              <ShoppingBag size={28} />
            </span>
            <strong>Your cart is empty</strong>
            <small>Add vitamins, first aid, or wellness essentials to get started.</small>
            <button type="button" className="primary-button" onClick={onClose}>
              Browse Essentials
            </button>
          </div>
        ) : (
          <>
            {/* Active Delivery Address Strip */}
            <div className="cart-addr-bar">
              <MapPin size={17} fill="#09ad4c" color="#ffffff" />
              <div className="cart-addr-copy">
                <small>Delivering to</small>
                <strong>{locationLabel}</strong>
              </div>
              <button
                type="button"
                className="loc-change-btn"
                onClick={() => {
                  onClose();
                  onChangeLocation?.();
                }}
              >
                Change
              </button>
            </div>

            {/* Cart Items List */}
            <div className="cart-items-list">
              {cart.map((item) => (
                <div key={item.id} className="cart-item-row">
                  <div className="cart-item-img">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="cart-item-copy">
                    <strong>{item.name}</strong>
                    <div className="cart-item-price">
                      <span>₹{item.price * item.qty}</span>
                      {item.old && <del>₹{item.old * item.qty}</del>}
                    </div>
                  </div>
                  <div className="card-stepper compact">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => onUpdateQty(item.id, -1)}
                    >
                      {item.qty === 1 ? <Trash2 size={13} /> : <Minus size={14} />}
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => onUpdateQty(item.id, 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Bill Summary */}
            <div className="cart-bill">
              <div>
                <span>Item total (MRP)</span>
                <span>₹{mrpTotal}</span>
              </div>
              {savings > 0 && (
                <div className="cart-bill-save">
                  <span>Product discount</span>
                  <span>− ₹{savings}</span>
                </div>
              )}
              <div>
                <span>Delivery (2–5 km)</span>
                <span className="cart-free-tag">Confirmed by shop</span>
              </div>
              <div className="cart-bill-total">
                <strong>Estimated Total</strong>
                <strong>₹{subtotal}</strong>
              </div>
            </div>

            <div className="sheet-privacy">
              <ShieldCheck size={16} />
              <span>
                Your phone number &amp; exact flat stay hidden until a licensed pharmacy accepts.
              </span>
            </div>

            <button
              type="button"
              className="primary-button cart-cta-btn"
              onClick={handleCheckout}
            >
              Send Wellness Order · ₹{subtotal} <ArrowRight size={17} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
