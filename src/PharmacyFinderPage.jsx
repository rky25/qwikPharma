import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Clock,
  Store,
  CheckCircle2,
  Star,
  Radar,
  Percent,
  Sparkles,
  FileText,
  Pill,
} from 'lucide-react';

// Base simulated local pharmacies around user's pinned coordinates (2–5 km radius)
const PHARMACY_TEMPLATES = [
  {
    id: 'ph-1',
    name: 'Shree Ram Medical',
    dLat: 0.0082,
    dLng: 0.0064,
    distanceKm: 1.2,
    etaMins: 18,
    discountPct: 10,
    rating: 4.8,
    dlCode: 'JH-DEO-20/4821',
    availability: 'All items available',
    delayMs: 2200,
    deliveryFee: 20,
  },
  {
    id: 'ph-2',
    name: 'Baba Baidyanath Pharma',
    dLat: -0.0095,
    dLng: 0.0112,
    distanceKm: 1.8,
    etaMins: 22,
    discountPct: 12,
    rating: 4.7,
    dlCode: 'JH-DEO-21/3319',
    availability: 'All items available',
    delayMs: 4600,
    deliveryFee: 15,
  },
  {
    id: 'ph-3',
    name: 'Maa Kali Medical Hall',
    dLat: 0.0145,
    dLng: -0.0138,
    distanceKm: 2.4,
    etaMins: 25,
    discountPct: 15,
    rating: 4.9,
    dlCode: 'JH-DEO-20/5190',
    availability: 'All items available',
    delayMs: 7000,
    deliveryFee: 0,
  },
  {
    id: 'ph-4',
    name: 'CarePlus Medicos',
    dLat: -0.0128,
    dLng: -0.0084,
    distanceKm: 2.0,
    etaMins: 20,
    discountPct: 8,
    rating: 4.5,
    dlCode: 'JH-DEO-21/2944',
    availability: '1 item generic option',
    delayMs: 9200,
    deliveryFee: 15,
  },
  {
    id: 'ph-5',
    name: 'City Life Pharmacy',
    dLat: 0.0046,
    dLng: -0.0195,
    distanceKm: 2.7,
    etaMins: 27,
    discountPct: 18,
    rating: 4.6,
    dlCode: 'JH-DEO-20/6102',
    availability: 'All items available',
    delayMs: 11400,
    deliveryFee: 20,
  },
];

const DEFAULT_COORDS = { lat: 24.4823, lng: 86.6958 };

export default function PharmacyFinderPage({
  order,
  activeAddress,
  onConfirmPharmacy,
  onBack,
}) {
  const userCoords = useMemo(
    () => ({
      lat: activeAddress?.lat || DEFAULT_COORDS.lat,
      lng: activeAddress?.lng || DEFAULT_COORDS.lng,
    }),
    [activeAddress]
  );

  // Realistic base MRP estimated from item count (demo preview before real backend quote)
  const baseMrp = useMemo(() => {
    if (order?.items?.length) {
      const qtySum = order.items.reduce((s, it) => s + (it.qty || 1), 0);
      return Math.max(220, qtySum * 185);
    }
    return 500;
  }, [order]);

  const pharmacies = useMemo(
    () =>
      PHARMACY_TEMPLATES.map((ph) => {
        const discountAmt = Math.round((baseMrp * ph.discountPct) / 100);
        const subtotal = baseMrp - discountAmt;
        return {
          ...ph,
          lat: userCoords.lat + ph.dLat,
          lng: userCoords.lng + ph.dLng,
          mrp: baseMrp,
          discountAmt,
          finalTotal: subtotal + ph.deliveryFee,
        };
      }),
    [userCoords, baseMrp]
  );

  const [acceptedIds, setAcceptedIds] = useState([]);
  const [sortBy, setSortBy] = useState('discount'); // 'discount' | 'distance' | 'eta'
  const [focusedId, setFocusedId] = useState(null);
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const timersRef = useRef([]);

  // Simulate nearby pharmacies accepting & sending their discount bids one by one
  useEffect(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = pharmacies.map((ph) =>
      setTimeout(() => {
        setAcceptedIds((prev) => (prev.includes(ph.id) ? prev : [...prev, ph.id]));
      }, ph.delayMs)
    );
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
    };
  }, [pharmacies]);

  const showAllNow = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    setAcceptedIds(pharmacies.map((p) => p.id));
  };

  // Mount Leaflet map with 3.2 km radius & customer pin
  useEffect(() => {
    if (!mapContainerRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: [userCoords.lat, userCoords.lng],
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);

    // 2–5 km broadcast radius ring
    L.circle([userCoords.lat, userCoords.lng], {
      radius: 3100,
      color: '#09ad4c',
      weight: 2,
      dashArray: '6 6',
      fillColor: '#09ad4c',
      fillOpacity: 0.08,
    }).addTo(map);

    // Customer location pulsing dot
    const userIcon = L.divIcon({
      className: 'pf-user-icon-wrap',
      html: `<div class="pf-user-pulse"><span></span></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
    L.marker([userCoords.lat, userCoords.lng], { icon: userIcon }).addTo(map);

    mapRef.current = map;
    const resizeTimer = setTimeout(() => map.invalidateSize(), 140);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, [userCoords]);

  // Sync pharmacy pins live as shops accept & post discounts
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    pharmacies.forEach((ph) => {
      const accepted = acceptedIds.includes(ph.id);
      const isFocused = focusedId === ph.id;
      const html = accepted
        ? `<div class="pf-pin accepted ${isFocused ? 'focused' : ''}"><b>${ph.discountPct}% OFF</b><span>+</span></div>`
        : `<div class="pf-pin waiting"><span>+</span></div>`;

      const icon = L.divIcon({
        className: 'pf-pin-wrap',
        html,
        iconSize: accepted ? [74, 34] : [26, 26],
        iconAnchor: accepted ? [37, 30] : [13, 13],
      });

      if (markersRef.current[ph.id]) {
        markersRef.current[ph.id].setIcon(icon);
      } else {
        const marker = L.marker([ph.lat, ph.lng], { icon }).addTo(map);
        marker.on('click', () => {
          setFocusedId(ph.id);
          if (acceptedIdsRef.current.includes(ph.id)) {
            setSelectedPharmacy(ph);
          }
        });
        markersRef.current[ph.id] = marker;
      }
    });
  }, [pharmacies, acceptedIds, focusedId]);

  // Latest ref for marker click handlers
  const acceptedIdsRef = useRef(acceptedIds);
  useEffect(() => {
    acceptedIdsRef.current = acceptedIds;
  }, [acceptedIds]);

  const acceptedOffers = useMemo(() => {
    const list = pharmacies.filter((p) => acceptedIds.includes(p.id));
    return [...list].sort((a, b) => {
      if (sortBy === 'distance') return a.distanceKm - b.distanceKm;
      if (sortBy === 'eta') return a.etaMins - b.etaMins;
      return b.discountPct - a.discountPct;
    });
  }, [pharmacies, acceptedIds, sortBy]);

  const bestDiscountId = useMemo(() => {
    if (!acceptedOffers.length) return null;
    return acceptedOffers.reduce((best, cur) =>
      cur.discountPct > best.discountPct ? cur : best
    ).id;
  }, [acceptedOffers]);

  const allResponded = acceptedIds.length >= pharmacies.length;

  return (
    <section className="pf-page">
      {/* LEFT / TOP: LIVE INTERACTIVE MAP */}
      <div className="pf-map-col">
        <div className="pf-map-overlay-top">
          <button
            type="button"
            className="loc-map-back"
            aria-label="Back"
            onClick={onBack}
          >
            <ArrowLeft size={19} />
          </button>

          <div className="pf-live-pill">
            <span className={`pf-dot ${allResponded ? 'ready' : 'pulse'}`} />
            <span>
              {acceptedIds.length === 0
                ? 'Finding nearby pharmacies…'
                : allResponded
                ? `${acceptedIds.length} pharmacy offers ready`
                : `${acceptedIds.length} of ${pharmacies.length} accepted`}
            </span>
          </div>

          {!allResponded && (
            <button type="button" className="pf-skip-btn" onClick={showAllNow}>
              Show all
            </button>
          )}
        </div>

        <div ref={mapContainerRef} className="pf-leaflet-map" />

        <div className="pf-map-legend">
          <span><i className="leg-dot wait" /> Waiting ({pharmacies.length - acceptedIds.length})</span>
          <span><i className="leg-dot acc" /> Accepted ({acceptedIds.length})</span>
        </div>
      </div>

      {/* RIGHT / BOTTOM: OFFERS LIST OR SELECTED PHARMACY DETAIL */}
      <div className="pf-panel">
        {selectedPharmacy ? (
          /* ---- STEP 2: SELECTED PHARMACY ORDER DETAIL & CONFIRM ---- */
          <div className="pf-detail-view">
            <button
              type="button"
              className="pf-back-offers"
              onClick={() => setSelectedPharmacy(null)}
            >
              <ArrowLeft size={16} /> All {acceptedOffers.length} offers
            </button>

            <div className="pf-chosen-card">
              <div className="pf-chosen-head">
                <span className="pf-store-badge">
                  <Store size={22} />
                </span>
                <div className="pf-chosen-meta">
                  <strong>{selectedPharmacy.name}</strong>
                  <small>
                    <Star size={12} fill="#f59e0b" color="#f59e0b" /> {selectedPharmacy.rating} ·{' '}
                    {selectedPharmacy.distanceKm} km · ~{selectedPharmacy.etaMins} mins
                  </small>
                  <small className="pf-dl-tag">
                    <ShieldCheck size={12} /> DL Verified ({selectedPharmacy.dlCode})
                  </small>
                </div>
                <span className="pf-disc-badge lg">{selectedPharmacy.discountPct}% OFF</span>
              </div>

              <div className="pf-avail-row">
                <CheckCircle2 size={15} />
                <span>{selectedPharmacy.availability}</span>
              </div>
            </div>

            {/* Order details */}
            <div className="pf-summary-box">
              <div className="pf-box-title">
                <FileText size={15} /> Order Summary ({order?.id})
              </div>
              <div className="pf-sum-row">
                <span>Order type</span>
                <strong>{order?.scope || 'All medicines on Rx'}</strong>
              </div>
              <div className="pf-sum-row">
                <span>Delivery area</span>
                <strong>{order?.location || 'Deoghar, Jharkhand'}</strong>
              </div>
              {order?.items?.length > 0 && (
                <div className="pf-item-chips">
                  {order.items.map((it, idx) => (
                    <span key={it.id || idx} className="pf-item-chip">
                      <Pill size={12} /> {it.kind === 'strip' ? 'Strip photo' : it.name} × {it.qty}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Discount & bill breakdown */}
            <div className="pf-bill-box">
              <div className="pf-box-title">
                <Percent size={15} /> Bill Breakdown (with discount)
              </div>
              <div className="pf-sum-row">
                <span>Estimated MRP</span>
                <span>₹{selectedPharmacy.mrp}</span>
              </div>
              <div className="pf-sum-row save">
                <span>Pharmacy Discount ({selectedPharmacy.discountPct}%)</span>
                <strong>− ₹{selectedPharmacy.discountAmt}</strong>
              </div>
              <div className="pf-sum-row">
                <span>Delivery (2–5 km)</span>
                <strong>
                  {selectedPharmacy.deliveryFee === 0
                    ? 'FREE'
                    : `₹${selectedPharmacy.deliveryFee}`}
                </strong>
              </div>
              <div className="pf-sum-row total">
                <strong>Estimated Final Total</strong>
                <strong>₹{selectedPharmacy.finalTotal}</strong>
              </div>
            </div>

            <div className="sheet-privacy">
              <ShieldCheck size={16} />
              <span>
                Your phone number &amp; exact flat will be shared <strong>only</strong> with{' '}
                <strong>{selectedPharmacy.name}</strong> once you confirm.
              </span>
            </div>

            <button
              type="button"
              className="primary-button pf-confirm-cta"
              onClick={() => onConfirmPharmacy(selectedPharmacy)}
            >
              Proceed to Payment · ₹{selectedPharmacy.finalTotal} <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          /* ---- STEP 1: WAITING RADAR & LIVE COMPARE OFFERS ---- */
          <>
            <div className="pf-panel-head">
              <div>
                <h2>
                  {acceptedIds.length === 0
                    ? 'Finding your nearby pharmacy'
                    : 'Compare pharmacy offers'}
                </h2>
                <p>
                  <MapPin size={12} /> {order?.location || 'Deoghar, Jharkhand'} · Order{' '}
                  <strong>{order?.id}</strong>
                </p>
              </div>
            </div>

            {acceptedOffers.length === 0 ? (
              <div className="pf-waiting-card">
                <div className="pf-radar-ring">
                  <Radar size={32} />
                </div>
                <strong>No pharmacy has accepted yet</strong>
                <p>
                  Your prescription has been sent to <strong>{pharmacies.length} licensed shops</strong>{' '}
                  within 2–5 km. Offers &amp; discounts will appear here live as shops accept.
                </p>
                <div className="pf-wait-privacy">
                  <ShieldCheck size={14} /> Phone &amp; exact flat hidden while waiting
                </div>
              </div>
            ) : (
              <>
                <div className="pf-sort-row" role="tablist" aria-label="Sort pharmacy offers">
                  {[
                    ['discount', 'Best Discount'],
                    ['distance', 'Nearest'],
                    ['eta', 'Fastest'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={sortBy === key}
                      className={sortBy === key ? 'active' : ''}
                      onClick={() => setSortBy(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="pf-offers-list">
                  {acceptedOffers.map((ph) => {
                    const isBest = ph.id === bestDiscountId;
                    return (
                      <article
                        key={ph.id}
                        className={`pf-offer-card ${isBest ? 'best' : ''} ${
                          focusedId === ph.id ? 'focused' : ''
                        }`}
                        onMouseEnter={() => setFocusedId(ph.id)}
                        onClick={() => {
                          setFocusedId(ph.id);
                          setSelectedPharmacy(ph);
                        }}
                      >
                        {isBest && (
                          <div className="pf-best-tag">
                            <Sparkles size={11} /> Best Discount
                          </div>
                        )}
                        <div className="pf-offer-top">
                          <div className="pf-offer-info">
                            <strong>{ph.name}</strong>
                            <small>
                              <MapPin size={11} /> {ph.distanceKm} km · <Clock size={11} /> ~
                              {ph.etaMins} mins · <Star size={11} fill="#f59e0b" color="#f59e0b" />{' '}
                              {ph.rating}
                            </small>
                            <small className="pf-avail-mini">
                              <CheckCircle2 size={11} /> {ph.availability}
                            </small>
                          </div>
                          <span className="pf-disc-badge">{ph.discountPct}% OFF</span>
                        </div>

                        <div className="pf-offer-bottom">
                          <div className="pf-price-block">
                            <del>₹{ph.mrp}</del>
                            <strong>₹{ph.finalTotal}</strong>
                            <span className="pf-save-chip">Save ₹{ph.discountAmt}</span>
                          </div>
                          <button type="button" className="pf-select-btn">
                            Select <ArrowRight size={14} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {!allResponded && (
                  <div className="pf-more-coming">
                    <span className="pf-dot pulse" /> Waiting for{' '}
                    {pharmacies.length - acceptedIds.length} more nearby shop(s)…
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
