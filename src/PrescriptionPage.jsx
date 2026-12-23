import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Upload,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Plus,
  Minus,
  Trash2,
  FileText,
  Pill,
  ListChecks,
  Clock,
  X,
  RefreshCw,
} from 'lucide-react';

export default function PrescriptionPage({
  locationLabel = 'Deoghar, Jharkhand',
  onBack,
  onOrderCreated,
}) {
  const [rxFile, setRxFile] = useState(null);
  const [rxPreview, setRxPreview] = useState('');

  // 'all' | 'particular'
  const [orderScope, setOrderScope] = useState('all');

  // 'name' | 'strip'
  const [particularMode, setParticularMode] = useState('name');

  // Name entry state
  const [medName, setMedName] = useState('');
  const [medQty, setMedQty] = useState(1);

  // Strip photo draft state
  const [stripQty, setStripQty] = useState(1);

  // Unified list of particular medicines: { id, kind: 'name'|'strip', name?, previewUrl?, qty }
  const [items, setItems] = useState([]);

  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [showSourcePicker, setShowSourcePicker] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!rxFile) {
      setRxPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(rxFile);
    setRxPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [rxFile]);

  const handleRxPick = (e) => {
    const picked = e.target.files?.[0];
    if (picked) setRxFile(picked);
    setShowSourcePicker(false);
    e.target.value = '';
  };

  const addMedByName = (e) => {
    e?.preventDefault();
    const clean = medName.trim();
    if (!clean) return;
    setItems((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), kind: 'name', name: clean, qty: medQty },
    ]);
    setMedName('');
    setMedQty(1);
  };

  const handleAddStrip = (e) => {
    const pickedFiles = Array.from(e.target.files || []);
    if (!pickedFiles.length) return;
    const newEntries = pickedFiles.map((file, idx) => ({
      id: Date.now() + Math.random() + idx,
      kind: 'strip',
      name: file.name || 'Medicine strip photo',
      previewUrl: URL.createObjectURL(file),
      qty: stripQty,
    }));
    setItems((prev) => [...prev, ...newEntries]);
    setStripQty(1);
    e.target.value = '';
  };

  const updateItemQty = (id, delta) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: Math.max(1, Math.min(20, item.qty + delta)) } : item
      )
    );
  };

  const removeItem = (id) => {
    setItems((prev) => {
      const target = prev.find((x) => x.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((x) => x.id !== id);
    });
  };

  const canSubmit =
    Boolean(rxFile) && (orderScope === 'all' || items.length > 0);

  const handleSubmit = () => {
    if (!canSubmit) return;
    const order = {
      id: `QP-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'Prescription Order',
      scope:
        orderScope === 'all'
          ? 'All medicines on prescription'
          : `${items.length} particular medicine${items.length > 1 ? 's' : ''}`,
      items: orderScope === 'particular' ? items : [],
      location: locationLabel,
      rxName: rxFile?.name || 'Prescription photo',
      rxPreview,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setSubmittedOrder(order);
    onOrderCreated?.(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetAll = () => {
    items.forEach((it) => {
      if (it.previewUrl) URL.revokeObjectURL(it.previewUrl);
    });
    setRxFile(null);
    setOrderScope('all');
    setParticularMode('name');
    setMedName('');
    setMedQty(1);
    setStripQty(1);
    setItems([]);
    setSubmittedOrder(null);
  };

  /* ---- CONFIRMATION SCREEN ---- */
  if (submittedOrder) {
    return (
      <section className="rx-page">
        <header className="rx-header">
          <button type="button" className="rx-back-btn" onClick={onBack} aria-label="Back to home">
            <ArrowLeft size={20} />
          </button>
          <div className="rx-header-text">
            <h1>Order Sent</h1>
            <p>
              <MapPin size={12} /> {locationLabel}
            </p>
          </div>
          <span className="rx-header-spacer" aria-hidden="true" />
        </header>

        <div className="rx-success-card">
          <div className="success-badge">
            <CheckCircle2 size={40} />
          </div>
          <h2>Sent to nearby pharmacies!</h2>
          <p className="rx-success-sub">
            Licensed medical shops within <strong>2–5 km</strong> are reviewing your prescription.
            You&apos;ll receive the pharmacist-approved bill before packing.
          </p>

          <div className="rx-summary-grid">
            <div>
              <span>Order ID</span>
              <strong>{submittedOrder.id}</strong>
            </div>
            <div>
              <span>Delivery</span>
              <strong>~ 30 mins</strong>
            </div>
            <div>
              <span>Order Type</span>
              <strong>{submittedOrder.scope}</strong>
            </div>
          </div>

          {submittedOrder.items.length > 0 && (
            <div className="rx-confirm-items">
              <div className="rx-confirm-title">Requested Particular Medicines</div>
              {submittedOrder.items.map((item) => (
                <div key={item.id} className="rx-confirm-item">
                  {item.kind === 'strip' ? (
                    <img src={item.previewUrl} alt="Strip" />
                  ) : (
                    <span className="rx-pill-dot">
                      <Pill size={15} />
                    </span>
                  )}
                  <span className="rx-confirm-item-name">
                    {item.kind === 'strip' ? 'Strip photo' : item.name}
                  </span>
                  <strong>× {item.qty}</strong>
                </div>
              ))}
            </div>
          )}

          <div className="rx-eta-pill">
            <Clock size={15} />
            <span>4-digit delivery OTP will appear once a shop accepts</span>
          </div>

          <div className="rx-success-actions">
            <button type="button" className="sheet-secondary-btn" onClick={resetAll}>
              Upload Another
            </button>
            <button type="button" className="primary-button" onClick={onBack}>
              Back to Home <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* ---- MAIN SINGLE-PAGE PRESCRIPTION UPLOAD FLOW ---- */
  return (
    <section className="rx-page">
      {/* Top Bar */}
      <header className="rx-header">
        <button type="button" className="rx-back-btn" onClick={onBack} aria-label="Back to home">
          <ArrowLeft size={20} />
        </button>
        <div className="rx-header-text">
          <h1>Upload Prescription</h1>
          <p>
            <MapPin size={12} /> {locationLabel} · 2–5 km · ~30 mins
          </p>
        </div>
        <span className="rx-header-spacer" aria-hidden="true" />
      </header>

      {/* STEP 1: CAMERA + UPLOAD ON ONE PAGE */}
      <div className="rx-card">
        <div className="rx-step-head">
          <span className="rx-step-num">1</span>
          <div>
            <h2>Add your prescription photo</h2>
            <small>Take a clear photo with your camera or upload from gallery</small>
          </div>
        </div>

        {rxPreview ? (
          <div className="rx-preview-card">
            <img src={rxPreview} alt="Uploaded prescription preview" />
            <div className="rx-preview-bar">
              <div className="rx-preview-info">
                <CheckCircle2 size={16} color="#09ad4c" />
                <span>{rxFile?.name || 'Prescription attached'}</span>
              </div>
              <div className="rx-preview-btns">
                <button
                  type="button"
                  className="rx-mini-btn"
                  onClick={() => setShowSourcePicker(true)}
                >
                  <RefreshCw size={13} /> Change
                </button>
                <button
                  type="button"
                  className="rx-mini-btn danger"
                  onClick={() => setRxFile(null)}
                  aria-label="Remove prescription"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="rx-single-upload"
            onClick={() => setShowSourcePicker(true)}
          >
            <span className="rx-tile-icon green">
              <Camera size={28} />
            </span>
            <strong>Upload Prescription</strong>
            <small>Tap to choose Camera or Gallery</small>
          </button>
        )}
      </div>

      {/* STEP 2: ORDER ALL OR PARTICULAR (SHOWN CLEARLY AFTER UPLOAD) */}
      <div className={`rx-card ${!rxFile ? 'rx-card-muted' : ''}`}>
        <div className="rx-step-head">
          <span className={`rx-step-num ${!rxFile ? 'locked' : ''}`}>2</span>
          <div>
            <h2>What would you like to order?</h2>
            <small>
              {rxFile
                ? 'Choose all medicines on your Rx or only the ones you need'
                : 'Upload your prescription above to unlock this step'}
            </small>
          </div>
        </div>

        <div className="rx-scope-grid">
          <button
            type="button"
            disabled={!rxFile}
            className={`rx-scope-card ${orderScope === 'all' ? 'active' : ''}`}
            onClick={() => setOrderScope('all')}
          >
            <span className="rx-scope-icon">
              <FileText size={20} />
            </span>
            <div className="rx-scope-copy">
              <strong>Order All Medicines</strong>
              <small>Pack everything written on my prescription</small>
            </div>
            <span className="rx-radio" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!rxFile}
            className={`rx-scope-card ${orderScope === 'particular' ? 'active' : ''}`}
            onClick={() => setOrderScope('particular')}
          >
            <span className="rx-scope-icon">
              <ListChecks size={20} />
            </span>
            <div className="rx-scope-copy">
              <strong>Order Particular</strong>
              <small>Only 1–2 items by name or strip photo</small>
            </div>
            <span className="rx-radio" aria-hidden="true" />
          </button>
        </div>

        {/* IF PARTICULAR: CHOOSE BY NAME OR BY STRIP PHOTO */}
        {rxFile && orderScope === 'particular' && (
          <div className="rx-particular-box">
            <div className="rx-part-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={particularMode === 'name'}
                className={particularMode === 'name' ? 'active' : ''}
                onClick={() => setParticularMode('name')}
              >
                <Pill size={15} /> Type Name
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={particularMode === 'strip'}
                className={particularMode === 'strip' ? 'active' : ''}
                onClick={() => setParticularMode('strip')}
              >
                <Camera size={15} /> Strip Photos
              </button>
            </div>

            {particularMode === 'name' ? (
              <form className="rx-name-form" onSubmit={addMedByName}>
                <input
                  type="text"
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  placeholder="Enter medicine name (e.g. Dolo 650)"
                  aria-label="Medicine name"
                />
                <div className="qty-stepper compact">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setMedQty((q) => Math.max(1, q - 1))}
                  >
                    <Minus size={14} />
                  </button>
                  <span>{medQty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setMedQty((q) => Math.min(20, q + 1))}
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button
                  type="submit"
                  className="rx-add-btn"
                  disabled={!medName.trim()}
                >
                  <Plus size={16} /> Add
                </button>
              </form>
            ) : (
              <div className="rx-strip-picker">
                <div className="rx-strip-qty-row">
                  <span>Quantity for strip</span>
                  <div className="qty-stepper compact">
                    <button
                      type="button"
                      aria-label="Decrease strip quantity"
                      onClick={() => setStripQty((q) => Math.max(1, q - 1))}
                    >
                      <Minus size={14} />
                    </button>
                    <span>{stripQty}</span>
                    <button
                      type="button"
                      aria-label="Increase strip quantity"
                      onClick={() => setStripQty((q) => Math.min(20, q + 1))}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="rx-strip-btn-row">
                  <label className="rx-strip-btn camera">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleAddStrip}
                    />
                    <Camera size={17} /> Camera (Strip)
                  </label>
                  <label className="rx-strip-btn upload">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleAddStrip}
                    />
                    <Upload size={17} /> Upload Multiple
                  </label>
                </div>
                <small className="rx-strip-tip">
                  You can select multiple strip photos at once from gallery, or click Camera to add one by one.
                </small>
              </div>
            )}

            {/* Selected medicines list (supports mixing typed names + strip photos!) */}
            {items.length > 0 ? (
              <div className="rx-item-list">
                <div className="rx-list-label">
                  Selected medicines ({items.length})
                </div>
                {items.map((item) => (
                  <div key={item.id} className="rx-item-row">
                    {item.kind === 'strip' ? (
                      <img src={item.previewUrl} alt="Strip preview" className="rx-item-thumb" />
                    ) : (
                      <span className="rx-pill-dot">
                        <Pill size={16} />
                      </span>
                    )}
                    <div className="rx-item-copy">
                      <strong>{item.kind === 'strip' ? 'Strip Photo' : item.name}</strong>
                      <small>{item.kind === 'strip' ? item.name : 'Added by name'}</small>
                    </div>
                    <div className="qty-stepper compact">
                      <button
                        type="button"
                        aria-label="Decrease"
                        onClick={() => updateItemQty(item.id, -1)}
                      >
                        <Minus size={13} />
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        aria-label="Increase"
                        onClick={() => updateItemQty(item.id, 1)}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="rx-item-del"
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove item"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rx-empty-hint">
                Add at least 1 medicine by name or upload its strip photo. You can mix both!
              </p>
            )}
          </div>
        )}
      </div>

      <div className="sheet-privacy">
        <ShieldCheck size={17} />
        <span>
          Your phone number &amp; exact flat stay hidden until a licensed pharmacy accepts your
          order. No Schedule X drugs allowed.
        </span>
      </div>

      {/* STICKY SUBMIT BAR */}
      <div className="rx-sticky-bar">
        <button
          type="button"
          className="primary-button rx-submit-btn"
          disabled={!canSubmit}
          onClick={handleSubmit}
        >
          {!rxFile
            ? 'Upload Prescription First'
            : orderScope === 'particular' && items.length === 0
            ? 'Add at least 1 Medicine'
            : `Send to Nearby Pharmacies`}
          <ArrowRight size={18} />
        </button>
      </div>

      {/* CAMERA / GALLERY SOURCE PICKER */}
      {showSourcePicker && (
        <div
          className="modal-backdrop"
          onClick={() => setShowSourcePicker(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="rx-picker-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" aria-hidden="true" />
            <div className="rx-picker-head">
              <h3>Upload Prescription</h3>
              <button
                type="button"
                className="sheet-icon-btn"
                aria-label="Close"
                onClick={() => setShowSourcePicker(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="rx-picker-options">
              <label className="rx-picker-opt camera">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleRxPick}
                />
                <span className="rx-tile-icon green sm">
                  <Camera size={22} />
                </span>
                <div>
                  <strong>Take Photo (Camera)</strong>
                  <small>Open camera and capture prescription</small>
                </div>
              </label>

              <label className="rx-picker-opt gallery">
                <input type="file" accept="image/*" onChange={handleRxPick} />
                <span className="rx-tile-icon blue sm">
                  <Upload size={22} />
                </span>
                <div>
                  <strong>Choose from Gallery</strong>
                  <small>Pick a saved photo or screenshot</small>
                </div>
              </label>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
