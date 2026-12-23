import React, { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowLeft,
  Search,
  Crosshair,
  MapPin,
  Home,
  Briefcase,
  Bookmark,
  Trash2,
  Check,
  ShieldCheck,
  X,
  Loader2,
  Navigation,
  ChevronRight,
} from 'lucide-react';

const SAVED_KEY = 'qwikpharma_saved_addresses_v1';
const DEFAULT_COORDS = { lat: 24.4823, lng: 86.6958 }; // Deoghar, Jharkhand

function readSaved() {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSaved(list) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

function formatShortArea(data) {
  const a = data?.address || {};
  const primary =
    a.neighbourhood ||
    a.suburb ||
    a.road ||
    a.quarter ||
    a.village ||
    a.town ||
    a.city_district ||
    a.city ||
    a.county;
  const secondary = a.city || a.town || a.state_district || a.state;
  if (primary && secondary && primary !== secondary) return `${primary}, ${secondary}`;
  if (primary) return primary;
  if (secondary) return secondary;
  if (data?.display_name) {
    return data.display_name.split(',').slice(0, 2).join(',').trim();
  }
  return 'Selected location';
}

function TagIcon({ tag }) {
  if (tag === 'Home') return <Home size={17} />;
  if (tag === 'Work') return <Briefcase size={17} />;
  return <Bookmark size={17} />;
}

export default function LocationPicker({ isOpen, activeAddress, onSelect, onClose }) {
  const [step, setStep] = useState('search'); // 'search' | 'map' | 'details'
  const [saved, setSaved] = useState(() => readSaved());

  // Search state
  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // GPS & Map state
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [coords, setCoords] = useState(() =>
    activeAddress?.lat && activeAddress?.lng
      ? { lat: activeAddress.lat, lng: activeAddress.lng }
      : DEFAULT_COORDS
  );
  const [isDragging, setIsDragging] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [pinArea, setPinArea] = useState(activeAddress?.shortArea || 'Deoghar, Jharkhand');
  const [pinFull, setPinFull] = useState(activeAddress?.fullAddress || 'Deoghar, Jharkhand, India');

  // Address details form state
  const [orderFor, setOrderFor] = useState('myself'); // 'myself' | 'other'
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [manualArea, setManualArea] = useState('');
  const [cityPincode, setCityPincode] = useState('');
  const [flatNo, setFlatNo] = useState('');
  const [landmark, setLandmark] = useState('');
  const [tag, setTag] = useState('Home');
  const [cameFromManual, setCameFromManual] = useState(false);

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const geocodeAbortRef = useRef(null);
  const geocodeTimerRef = useRef(null);

  // Reset modal view each time it opens
  useEffect(() => {
    if (isOpen) {
      setStep('search');
      setSearchText('');
      setResults([]);
      setGpsError('');
      setSaved(readSaved());
      setOrderFor('myself');
      setReceiverName('');
      setReceiverPhone('');
      setFlatNo('');
      setLandmark('');
      setTag('Home');
      setCameFromManual(false);
      if (activeAddress?.lat && activeAddress?.lng) {
        setCoords({ lat: activeAddress.lat, lng: activeAddress.lng });
      }
      if (activeAddress?.shortArea) {
        setPinArea(activeAddress.shortArea);
        setManualArea(activeAddress.shortArea);
      }
      if (activeAddress?.fullAddress) setPinFull(activeAddress.fullAddress);
    }
  }, [isOpen, activeAddress]);

  // Lock page scroll while picker is open
  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  // Live address search (OpenStreetMap Nominatim, debounced)
  useEffect(() => {
    if (!isOpen || step !== 'search') return undefined;
    const q = searchText.trim();
    if (q.length < 3) {
      setResults([]);
      setSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&countrycodes=in&q=${encodeURIComponent(
          q
        )}`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error('Search failed');
        const data = await res.json();
        setResults(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== 'AbortError') setResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchText, isOpen, step]);

  // Reverse geocode coordinates -> human area & full address
  const reverseGeocode = useCallback((lat, lng) => {
    if (geocodeTimerRef.current) clearTimeout(geocodeTimerRef.current);
    if (geocodeAbortRef.current) geocodeAbortRef.current.abort();

    setGeocoding(true);
    geocodeTimerRef.current = setTimeout(async () => {
      const controller = new AbortController();
      geocodeAbortRef.current = controller;
      try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${lat}&lon=${lng}`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error('Reverse geocode failed');
        const data = await res.json();
        setPinArea(formatShortArea(data));
        setPinFull(data?.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setPinArea(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
          setPinFull('Pinned location (add landmark details below)');
        }
      } finally {
        setGeocoding(false);
      }
    }, 350);
  }, []);

  // Mount & clean up Leaflet map when in 'map' step
  useEffect(() => {
    if (!isOpen || step !== 'map' || !mapContainerRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: [coords.lat, coords.lng],
      zoom: 16,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    map.on('movestart', () => setIsDragging(true));
    map.on('moveend', () => {
      setIsDragging(false);
      const center = map.getCenter();
      setCoords({ lat: center.lat, lng: center.lng });
      reverseGeocode(center.lat, center.lng);
    });

    mapRef.current = map;
    reverseGeocode(coords.lat, coords.lng);

    const resizeTimer = setTimeout(() => map.invalidateSize(), 120);

    return () => {
      clearTimeout(resizeTimer);
      if (geocodeTimerRef.current) clearTimeout(geocodeTimerRef.current);
      if (geocodeAbortRef.current) geocodeAbortRef.current.abort();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, step]);

  if (!isOpen) return null;

  const handleUseCurrentGps = (recenterOnly = false) => {
    if (!navigator.geolocation) {
      setGpsError('GPS is not supported on this browser. Please search your area instead.');
      return;
    }
    setGpsError('');
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setGpsLoading(false);
        setCoords(next);
        if (recenterOnly && mapRef.current) {
          mapRef.current.setView([next.lat, next.lng], 17, { animate: true });
        } else {
          setStep('map');
        }
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === 1) {
          setGpsError('Location permission denied. Enable GPS or search your area above.');
        } else {
          setGpsError('Could not fetch GPS location right now. Try searching your area.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  const handlePickResult = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    setCoords({ lat, lng });
    setPinArea(formatShortArea(item));
    setPinFull(item.display_name || '');
    setStep('map');
  };

  const openDetailsFromMap = () => {
    setCameFromManual(false);
    setManualArea(pinArea);
    setCityPincode('');
    setStep('details');
  };

  const openManualEntry = () => {
    setCameFromManual(true);
    setManualArea('');
    setCityPincode('');
    setStep('details');
  };

  const phoneClean = receiverPhone.replace(/\D/g, '');
  const isOtherValid =
    orderFor === 'myself' || (receiverName.trim().length > 0 && phoneClean.length === 10);
  const effectiveArea = (cameFromManual ? manualArea : manualArea || pinArea).trim();
  const canSave =
    flatNo.trim().length > 0 && effectiveArea.length > 0 && isOtherValid;

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!canSave) return;
    const areaDisplay =
      cameFromManual && cityPincode.trim()
        ? `${effectiveArea}, ${cityPincode.trim()}`
        : effectiveArea;
    const entry = {
      id: `${Date.now()}`,
      tag,
      label: tag,
      orderFor,
      receiverName: orderFor === 'other' ? receiverName.trim() : '',
      receiverPhone: orderFor === 'other' ? phoneClean : '',
      flatNo: flatNo.trim(),
      landmark: landmark.trim(),
      shortArea: areaDisplay,
      fullAddress: cameFromManual
        ? `${flatNo.trim()}, ${effectiveArea}${landmark.trim() ? `, ${landmark.trim()}` : ''}${
            cityPincode.trim() ? `, ${cityPincode.trim()}` : ''
          }`
        : pinFull,
      lat: cameFromManual ? null : coords.lat,
      lng: cameFromManual ? null : coords.lng,
    };
    const nextList = [entry, ...saved].slice(0, 6);
    setSaved(nextList);
    writeSaved(nextList);
    onSelect(entry);
    onClose();
  };

  const handleDeleteSaved = (e, id) => {
    e.stopPropagation();
    const nextList = saved.filter((a) => a.id !== id);
    setSaved(nextList);
    writeSaved(nextList);
  };

  return (
    <div className="loc-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="loc-sheet" onClick={(e) => e.stopPropagation()}>
        {/* ====================================================
            STEP 1: SEARCH / USE CURRENT LOCATION / SAVED
            ==================================================== */}
        {step === 'search' && (
          <>
            <div className="loc-header">
              <button type="button" className="loc-circle-btn" onClick={onClose} aria-label="Back">
                <ArrowLeft size={19} />
              </button>
              <h2>Select a location</h2>
              <span className="loc-header-spacer" aria-hidden="true" />
            </div>

            <div className="loc-search-box">
              <Search size={18} className="loc-search-icon" />
              <input
                type="text"
                autoFocus
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search for area, street name, landmark..."
                aria-label="Search delivery location"
              />
              {searchText && (
                <button
                  type="button"
                  className="loc-clear-btn"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchText('');
                    setResults([]);
                  }}
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Use Current Location (GPS) */}
            <button
              type="button"
              className="loc-gps-row"
              disabled={gpsLoading}
              onClick={() => handleUseCurrentGps(false)}
            >
              <span className="loc-gps-icon">
                {gpsLoading ? <Loader2 size={19} className="spin" /> : <Crosshair size={19} />}
              </span>
              <div className="loc-gps-copy">
                <strong>{gpsLoading ? 'Detecting your location...' : 'Use current location'}</strong>
                <small>Auto-detect using GPS for accurate 2–5 km radius</small>
              </div>
              <ChevronRight size={18} className="loc-muted-arrow" />
            </button>

            {gpsError && <div className="loc-error">{gpsError}</div>}

            {/* Live Autocomplete Results */}
            {searchText.trim().length >= 3 && (
              <div className="loc-list-section">
                <div className="loc-section-label">
                  {searching ? 'Searching...' : 'Search results'}
                </div>
                {results.length > 0 ? (
                  results.map((item) => {
                    const short = formatShortArea(item);
                    return (
                      <button
                        type="button"
                        key={item.place_id}
                        className="loc-result-row"
                        onClick={() => handlePickResult(item)}
                      >
                        <MapPin size={18} className="loc-pin-muted" />
                        <div className="loc-result-copy">
                          <strong>{short}</strong>
                          <small>{item.display_name}</small>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  !searching && (
                    <p className="loc-empty">
                      No matching places found. Try a nearby landmark or city name.
                    </p>
                  )
                )}
              </div>
            )}

            {/* Saved Addresses */}
            {searchText.trim().length < 3 && (
              <div className="loc-list-section">
                <div className="loc-section-label">Saved addresses</div>
                {saved.length > 0 ? (
                  saved.map((addr) => {
                    const isSelected = activeAddress?.id && activeAddress.id === addr.id;
                    return (
                      <div
                        key={addr.id}
                        role="button"
                        tabIndex={0}
                        className={`loc-saved-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          onSelect(addr);
                          onClose();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            onSelect(addr);
                            onClose();
                          }
                        }}
                      >
                        <span className="loc-saved-icon">
                          <TagIcon tag={addr.tag} />
                        </span>
                        <div className="loc-saved-copy">
                          <div className="loc-saved-title">
                            <strong>
                              {addr.tag}
                              {addr.orderFor === 'other' && addr.receiverName
                                ? ` · ${addr.receiverName}`
                                : ''}
                            </strong>
                            {isSelected && (
                              <span className="loc-active-dot">
                                <Check size={11} strokeWidth={3} /> Active
                              </span>
                            )}
                          </div>
                          <small>
                            {addr.flatNo}
                            {addr.landmark ? `, ${addr.landmark}` : ''} · {addr.shortArea}
                            {addr.orderFor === 'other' && addr.receiverPhone
                              ? ` · +91 ${addr.receiverPhone}`
                              : ''}
                          </small>
                        </div>
                        <button
                          type="button"
                          className="loc-del-btn"
                          aria-label="Delete saved address"
                          onClick={(e) => handleDeleteSaved(e, addr.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <p className="loc-empty">
                    No saved addresses yet. Tap <strong>Use current location</strong> or search
                    above to pin your building on the map.
                  </p>
                )}

                <div className="loc-quick-actions">
                  <button
                    type="button"
                    className="loc-manual-map-btn primary-tint"
                    onClick={openManualEntry}
                  >
                    + Enter address manually
                  </button>
                  <button
                    type="button"
                    className="loc-manual-map-btn"
                    onClick={() => setStep('map')}
                  >
                    <MapPin size={15} /> Pick on map
                  </button>
                </div>
              </div>
            )}

            <div className="sheet-privacy loc-privacy-foot">
              <ShieldCheck size={16} />
              <span>
                Only your general area is shared with pharmacies (2–5 km). Your exact flat number
                stays hidden until a shop accepts.
              </span>
            </div>
          </>
        )}

        {/* ====================================================
            STEP 2: INTERACTIVE MAP WITH FIXED CENTER PIN
            ==================================================== */}
        {step === 'map' && (
          <div className="loc-map-stage">
            <div className="loc-map-top-overlay">
              <button
                type="button"
                className="loc-map-back"
                aria-label="Back to search"
                onClick={() => setStep('search')}
              >
                <ArrowLeft size={19} />
              </button>
              <button
                type="button"
                className="loc-map-search-pill"
                onClick={() => setStep('search')}
              >
                <Search size={15} />
                <span>Search area or landmark...</span>
              </button>
            </div>

            <div className="loc-map-wrap">
              <div ref={mapContainerRef} className="loc-leaflet-canvas" />

              {/* Fixed center pin like Zomato / Blinkit */}
              <div className={`loc-center-pin ${isDragging ? 'lifting' : ''}`} aria-hidden="true">
                <div className="loc-pin-tooltip">
                  {isDragging ? 'Release to set pin' : 'Move pin to exact building'}
                </div>
                <div className="loc-pin-head">
                  <span className="loc-pin-core" />
                </div>
                <div className="loc-pin-stem" />
                <div className="loc-pin-shadow" />
              </div>

              <button
                type="button"
                className="loc-recenter-btn"
                onClick={() => handleUseCurrentGps(true)}
                aria-label="Re-center to current GPS"
              >
                {gpsLoading ? <Loader2 size={18} className="spin" /> : <Navigation size={18} />}
                <span>Current location</span>
              </button>
            </div>

            <div className="loc-map-card">
              {gpsError && <div className="loc-error compact">{gpsError}</div>}
              <div className="loc-pin-address">
                <span className="loc-addr-badge">
                  <MapPin size={20} fill="#09ad4c" color="#ffffff" />
                </span>
                <div className="loc-addr-copy">
                  <strong>{geocoding ? 'Locating address...' : pinArea}</strong>
                  <small>{geocoding ? 'Fetching street details from map' : pinFull}</small>
                </div>
              </div>

              <button
                type="button"
                className="primary-button loc-confirm-btn"
                disabled={geocoding}
                onClick={openDetailsFromMap}
              >
                Confirm Location
              </button>
            </div>
          </div>
        )}

        {/* ====================================================
            STEP 3: ADDRESS DETAILS & TAG (HOME / WORK / OTHER)
            ==================================================== */}
        {step === 'details' && (
          <form className="loc-details-stage" onSubmit={handleSaveAddress}>
            <div className="loc-header">
              <button
                type="button"
                className="loc-circle-btn"
                onClick={() => setStep(cameFromManual ? 'search' : 'map')}
                aria-label="Back"
              >
                <ArrowLeft size={19} />
              </button>
              <h2>{cameFromManual ? 'Enter address manually' : 'Enter address details'}</h2>
              <span className="loc-header-spacer" aria-hidden="true" />
            </div>

            {!cameFromManual && (
              <div className="loc-selected-preview">
                <span className="loc-addr-badge">
                  <MapPin size={18} fill="#09ad4c" color="#ffffff" />
                </span>
                <div className="loc-addr-copy">
                  <strong>{pinArea}</strong>
                  <small>{pinFull}</small>
                </div>
                <button type="button" className="loc-change-btn" onClick={() => setStep('map')}>
                  Change
                </button>
              </div>
            )}

            {/* WHO ARE YOU ORDERING FOR? (Zomato / Blinkit style) */}
            <div className="sheet-field">
              <label className="field-label">Who are you ordering for?</label>
              <div className="segmented-row">
                <button
                  type="button"
                  className={orderFor === 'myself' ? 'active' : ''}
                  onClick={() => setOrderFor('myself')}
                >
                  Myself
                </button>
                <button
                  type="button"
                  className={orderFor === 'other' ? 'active' : ''}
                  onClick={() => setOrderFor('other')}
                >
                  Someone else
                </button>
              </div>
            </div>

            {orderFor === 'other' && (
              <div className="loc-receiver-box">
                <div className="sheet-field">
                  <label className="field-label" htmlFor="qp-rec-name">
                    Receiver&apos;s name *
                  </label>
                  <input
                    id="qp-rec-name"
                    type="text"
                    className="sheet-input"
                    required
                    placeholder="e.g. Papa / Rajesh Kumar"
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                  />
                </div>
                <div className="sheet-field">
                  <label className="field-label" htmlFor="qp-rec-phone">
                    Receiver&apos;s mobile number (10 digits) *
                  </label>
                  <input
                    id="qp-rec-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className="sheet-input"
                    required
                    placeholder="e.g. 9876543210"
                    value={receiverPhone}
                    onChange={(e) => setReceiverPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  />
                  <small className="field-sub">
                    Delivery rider calls this number &amp; verifies the 4-digit OTP.
                  </small>
                </div>
              </div>
            )}

            {cameFromManual && (
              <>
                <div className="sheet-field">
                  <label className="field-label" htmlFor="qp-area">
                    Area / Street / Colony *
                  </label>
                  <input
                    id="qp-area"
                    type="text"
                    className="sheet-input"
                    required
                    placeholder="e.g. Caster's Town, Tower Chowk"
                    value={manualArea}
                    onChange={(e) => setManualArea(e.target.value)}
                  />
                </div>
                <div className="sheet-field">
                  <label className="field-label" htmlFor="qp-city">
                    City &amp; Pincode
                  </label>
                  <input
                    id="qp-city"
                    type="text"
                    className="sheet-input"
                    placeholder="e.g. Deoghar, 814112"
                    value={cityPincode}
                    onChange={(e) => setCityPincode(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="sheet-field">
              <label className="field-label" htmlFor="qp-flat">
                House / Flat / Floor no. *
              </label>
              <input
                id="qp-flat"
                type="text"
                className="sheet-input"
                required
                placeholder="e.g. Flat 204, 2nd Floor, Shanti Apartment"
                value={flatNo}
                onChange={(e) => setFlatNo(e.target.value)}
              />
            </div>

            <div className="sheet-field">
              <label className="field-label" htmlFor="qp-landmark">
                Nearby Landmark (optional)
              </label>
              <input
                id="qp-landmark"
                type="text"
                className="sheet-input"
                placeholder="e.g. Near Tower Chowk / Hanuman Temple"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
            </div>

            <div className="sheet-field">
              <label className="field-label">Save address as</label>
              <div className="loc-tag-row">
                {['Home', 'Work', 'Other'].map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={tag === option ? 'active' : ''}
                    onClick={() => setTag(option)}
                  >
                    <TagIcon tag={option} />
                    <span>{option}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="sheet-privacy">
              <ShieldCheck size={16} />
              <span>
                {orderFor === 'other'
                  ? "Receiver's phone number & exact flat stay hidden until a licensed pharmacy accepts."
                  : 'Your phone number & exact flat number stay hidden until a licensed pharmacy accepts.'}
              </span>
            </div>

            <button
              type="submit"
              className="primary-button loc-confirm-btn"
              disabled={!canSave}
            >
              Save Address &amp; Proceed
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
