import React from 'react';
import {
  X,
  Bell,
  Clock,
  CheckCircle2,
  Bike,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

const STAGE_MESSAGES = [
  'Notifying licensed pharmacies within 2–5 km.',
  'Pharmacy accepted! Pharmacist bill verified.',
  'Pre-seal photo proof captured & bag sealed.',
  'Out for delivery! Share your 4-digit OTP.',
  'Delivered safely. Thank you for ordering!',
];

export default function NotificationsSheet({ isOpen, orders, onOpenOrders, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="notif-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-header">
          <span className="sheet-header-spacer" aria-hidden="true" />
          <div className="sheet-title-wrap">
            <h3>Notifications</h3>
          </div>
          <button
            type="button"
            className="sheet-icon-btn"
            aria-label="Close notifications"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="notif-list">
          {orders.map((order) => {
            const st = Math.min(4, order.stage ?? 0);
            const Icon = st === 4 ? CheckCircle2 : st === 3 ? Bike : Clock;
            return (
              <button
                key={order.id}
                type="button"
                className="notif-row"
                onClick={() => {
                  onClose();
                  onOpenOrders?.();
                }}
              >
                <span className={`notif-icon ${st === 4 ? 'done' : 'live'}`}>
                  <Icon size={18} />
                </span>
                <div className="notif-copy">
                  <strong>
                    {order.id} · {order.type}
                  </strong>
                  <small>
                    {STAGE_MESSAGES[st]}
                    {st === 3 && order.otp ? ` (OTP: ${order.otp})` : ''}
                  </small>
                </div>
                <ChevronRight size={16} className="p-arrow" />
              </button>
            );
          })}

          <div className="notif-row static">
            <span className="notif-icon done">
              <ShieldCheck size={18} />
            </span>
            <div className="notif-copy">
              <strong>Welcome to QwikPharma</strong>
              <small>
                Genuine medicines from licensed local pharmacies (2–5 km) delivered in ~30 mins.
              </small>
            </div>
          </div>

          <div className="notif-row static">
            <span className="notif-icon live">
              <Bell size={18} />
            </span>
            <div className="notif-copy">
              <strong>Privacy First</strong>
              <small>
                Your phone number &amp; exact flat stay hidden until a pharmacy accepts your order.
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
