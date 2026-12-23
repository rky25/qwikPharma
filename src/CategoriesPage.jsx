import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  Minus,
  FileText,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CATEGORIES, CATALOG } from './catalog.js';

const CHIP_LIST = ['All', ...CATEGORIES.map((c) => c.name)];

export default function CategoriesPage({
  initialCategory = 'All',
  cart,
  onAdd,
  onUpdateQty,
  onStartRx,
  onBackHome,
}) {
  const [selected, setSelected] = useState(initialCategory || 'All');
  const [search, setSearch] = useState('');
  const chipRefs = useRef({});

  // Keep selected chip smoothly centered & fully visible whenever user switches or arrives from Home
  useEffect(() => {
    const el = chipRefs.current[selected];
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [selected]);

  const currentIdx = CHIP_LIST.indexOf(selected);
  const goShift = (delta) => {
    const nextIdx = Math.max(0, Math.min(CHIP_LIST.length - 1, currentIdx + delta));
    setSelected(CHIP_LIST[nextIdx]);
  };

  const getQty = (id) => cart.find((x) => x.id === id)?.qty || 0;

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CATALOG.filter((item) => {
      const catMatch = selected === 'All' || item.category === selected;
      const qMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.pack.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [selected, search]);

  const showRxBanner = selected === 'All' || selected === 'Medicines';

  return (
    <section className="cat-page">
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
          <h1>{selected === 'All' ? 'Categories' : selected}</h1>
          <p>
            {selected === 'Medicines'
              ? 'Prescription required'
              : 'Non-Rx wellness & daily care'}
          </p>
        </div>
        <span className="rx-header-spacer" aria-hidden="true" />
      </header>

      {/* Search bar inside categories */}
      <div className="cat-search">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search vitamins, baby care, first aid..."
          aria-label="Search wellness products"
        />
        {search && (
          <button
            type="button"
            className="loc-clear-btn"
            aria-label="Clear search"
            onClick={() => setSearch('')}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Category filter chips with one-by-one shift arrows & auto-center */}
      <div className="cat-chips-bar">
        <button
          type="button"
          className="cat-shift-btn"
          aria-label="Previous category"
          disabled={currentIdx <= 0}
          onClick={() => goShift(-1)}
        >
          <ChevronLeft size={16} strokeWidth={2.6} />
        </button>

        <div className="cat-chips" role="tablist" aria-label="Filter categories">
          {CHIP_LIST.map((name) => (
            <button
              key={name}
              ref={(el) => {
                chipRefs.current[name] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected === name}
              className={selected === name ? 'active' : ''}
              onClick={() => setSelected(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="cat-shift-btn"
          aria-label="Next category"
          disabled={currentIdx >= CHIP_LIST.length - 1}
          onClick={() => goShift(1)}
        >
          <ChevronRight size={16} strokeWidth={2.6} />
        </button>
      </div>

      {/* Prescription Required Banner for Medicines */}
      {showRxBanner && (
        <div className="cat-rx-banner">
          <div className="cat-rx-icon">
            <FileText size={22} />
          </div>
          <div className="cat-rx-copy">
            <strong>Need prescription medicines?</strong>
            <small>
              For your safety, we only deliver Rx medicines with a valid doctor&apos;s prescription.
            </small>
          </div>
          <button type="button" className="cat-rx-btn" onClick={onStartRx}>
            Upload Rx <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Non-Rx Product Grid */}
      {selected !== 'Medicines' ? (
        visibleItems.length > 0 ? (
          <div className="cat-grid">
            {visibleItems.map((p) => {
              const qty = getQty(p.id);
              return (
                <article
                  key={p.id}
                  className="cat-prod-card"
                  style={{ background: p.cardBg || '#ffffff' }}
                >
                  <div className="cat-prod-top">
                    <span className="discount-badge">{p.discount}</span>
                    <div className="cat-prod-img">
                      <img src={p.image} alt={p.name} />
                    </div>
                  </div>
                  <div className="cat-prod-body">
                    <small className="cat-prod-tag">{p.category}</small>
                    <b>{p.name}</b>
                    <small className="cat-prod-pack">{p.pack}</small>
                    <div className="cat-prod-foot">
                      <div className="price-row">
                        <strong>₹{p.price}</strong>
                        <del>₹{p.old}</del>
                      </div>
                      {qty > 0 ? (
                        <div className="card-stepper" aria-label={`Quantity for ${p.name}`}>
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => onUpdateQty(p.id, -1)}
                          >
                            <Minus size={13} strokeWidth={2.8} />
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => onUpdateQty(p.id, 1)}
                          >
                            <Plus size={13} strokeWidth={2.8} />
                          </button>
                        </div>
                      ) : (
                        <button type="button" className="add-button" onClick={() => onAdd(p)}>
                          Add <Plus size={13} strokeWidth={3} />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="cat-empty">
            <p>No non-Rx items matched &ldquo;{search}&rdquo;.</p>
            <button type="button" className="primary-button" onClick={onStartRx}>
              Upload Prescription instead <ArrowRight size={15} />
            </button>
          </div>
        )
      ) : (
        <div className="cat-med-info">
          <div className="sheet-privacy">
            <ShieldCheck size={17} />
            <span>
              Licensed pharmacists verify every prescription and share the approved bill before
              packing. No Schedule X drugs allowed.
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
