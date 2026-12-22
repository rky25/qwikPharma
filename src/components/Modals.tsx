import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, LocateFixed, Lock, MapPin, Search, ShieldCheck, X } from 'lucide-react';
import { detectGpsCoords, reverseGeocode, searchLocations } from '../services/geoService';
import type { GeoLocation, OrderModalMode } from '../types';

interface LocationModalProps {
  current: GeoLocation;
  onSelect: (loc: GeoLocation) => void;
  onClose: () => void;
}

export function LocationModal({ current, onSelect, onClose }: LocationModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUseGps = async () => {
    setLoading(true);
    setError('');
    try {
      const coords = await detectGpsCoords();
      const loc = await reverseGeocode(coords.lat, coords.lng);
      onSelect(loc);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to detect GPS location.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (query.trim().length < 2) return;
    setLoading(true);
    const list = await searchLocations(query);
    setResults(list);
    setLoading(false);
  };

  return (
    <div className="qp-backdrop" onClick={onClose}>
      <div className="qp-sheet" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800 }}>Delivery Location</h2>
            <p style={{ fontSize: 12.5, color: '#4b6163' }}>Find licensed medical shops within 2–5 km</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ border: 'none', background: '#eef5f4', borderRadius: 10, padding: 7, cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        <button type="button" className="qp-primary-btn" onClick={handleUseGps} disabled={loading}>
          <LocateFixed size={17} />
          {loading ? 'Detecting GPS...' : 'Use My Current GPS Location'}
        </button>

        {error && (
          <div style={{ fontSize: 12.5, color: '#dc2626', background: '#fef2f2', padding: 10, borderRadius: 10 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="qp-input"
            placeholder="Search Deoghar, area, or city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button
            type="button"
            onClick={handleSearch}
            style={{ border: 'none', background: '#063b3a', color: '#fff', borderRadius: 12, padding: '0 14px', cursor: 'pointer' }}
          >
            <Search size={18} />
          </button>
        </div>

        {results.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {results.map((r, i) => (
              <button
                key={`${r.lat}-${i}`}
                type="button"
                onClick={() => {
                  onSelect(r);
                  onClose();
                }}
                style={{
                  border: '1px solid #e4edf0',
                  background: '#fff',
                  borderRadius: 12,
                  padding: '10px 12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13.5,
                  fontWeight: 600,
                  color: '#063b3a',
                }}
              >
                <MapPin size={15} color="#08b451" />
                <span>{r.label}</span>
              </button>
            ))}
          </div>
        )}

        <div style={{ fontSize: 12, color: '#5d7074' }}>
          Current: <strong>{current.label}</strong>
        </div>
      </div>
    </div>
  );
}

interface OrderUploadModalProps {
  mode: Exclude<OrderModalMode, null>;
  location: GeoLocation;
  onClose: () => void;
  onPlaceOrder: (summary: string, type: 'rx' | 'strip') => void;
}

export function OrderUploadModal({ mode, location, onClose, onPlaceOrder }: OrderUploadModalProps) {
  const [image, setImage] = useState<string | null>(null);
  const [selection, setSelection] = useState<'all' | 'specific'>('all');
  const [note, setNote] = useState('');
  const [qty, setQty] = useState(1);
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!image && !note.trim()) {
      setError('Please upload a photo or write the medicine name.');
      return;
    }
    if (!address.trim()) {
      setError('Please enter your house / flat / landmark.');
      return;
    }
    const summary =
      mode === 'strip'
        ? `Strip Photo (${qty} strip${qty > 1 ? 's' : ''})${note ? ` • ${note}` : ''}`
        : selection === 'specific'
          ? `Rx (Specific: ${note || 'See photo'})`
          : 'Full Doctor Prescription';
    onPlaceOrder(summary, mode);
    onClose();
  };

  return (
    <div className="qp-backdrop" onClick={onClose}>
      <form className="qp-sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800 }}>
              {mode === 'rx' ? 'Upload Prescription' : 'Medicine by Photo'}
            </h2>
            <p style={{ fontSize: 12.5, color: '#4b6163' }}>
              Sending to licensed shops within 2–5 km of {location.city}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ border: 'none', background: '#eef5f4', borderRadius: 10, padding: 7, cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        <label className="qp-upload-box">
          <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handleFile} />
          {image ? (
            <img src={image} alt="Uploaded preview" className="qp-upload-preview" />
          ) : (
            <>
              <Camera size={26} color="#08b451" />
              <strong style={{ fontSize: 14 }}>
                {mode === 'rx' ? 'Tap to take or upload Prescription' : 'Tap to click Medicine Strip / Box'}
              </strong>
              <span style={{ fontSize: 12, color: '#4b6163' }}>
                {mode === 'rx' ? 'Verified by a registered local pharmacist' : 'Great when you want 1–2 exact medicines'}
              </span>
            </>
          )}
        </label>

        {mode === 'rx' ? (
          <>
            <div className="qp-toggle-pair">
              <button
                type="button"
                className={`qp-toggle-btn ${selection === 'all' ? 'active' : ''}`}
                onClick={() => setSelection('all')}
              >
                All on Prescription
              </button>
              <button
                type="button"
                className={`qp-toggle-btn ${selection === 'specific' ? 'active' : ''}`}
                onClick={() => setSelection('specific')}
              >
                Only Specific Ones
              </button>
            </div>
            {selection === 'specific' && (
              <textarea
                rows={2}
                className="qp-input"
                placeholder="e.g., Only #1 and #3 from prescription"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#eefaf3', padding: '10px 14px', borderRadius: 12 }}>
            <span style={{ fontSize: 13.5, fontWeight: 700 }}>Quantity (strips)</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid #ccead9', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>-</button>
              <strong>{qty}</strong>
              <button type="button" onClick={() => setQty((q) => q + 1)} style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid #ccead9', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>+</button>
            </div>
          </div>
        )}

        <input
          type="text"
          className="qp-input"
          placeholder="House / Flat / Landmark (for delivery)"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: '#046c37', background: '#e9f7ef', padding: '8px 12px', borderRadius: 10 }}>
          <Lock size={13} />
          <span>Phone &amp; flat number stay hidden until a licensed shop accepts.</span>
        </div>

        {error && (
          <div style={{ fontSize: 12.5, color: '#dc2626', background: '#fef2f2', padding: 10, borderRadius: 10 }}>
            {error}
          </div>
        )}

        <button type="submit" className="qp-primary-btn">
          <ShieldCheck size={17} />
          Find Nearby Medical Shops (~30 min)
        </button>
      </form>
    </div>
  );
}
