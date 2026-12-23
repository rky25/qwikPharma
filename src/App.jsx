import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  MapPin,
  ChevronDown,
  ChevronRight,
  Bell,
  Mic,
  ArrowRight,
  ShieldCheck,
  Bike,
  Handshake,
  Home,
  LayoutGrid,
  ClipboardList,
  UserRound,
  Plus,
  Minus,
  X,
  Check,
  ShoppingBag,
} from 'lucide-react';
import PrescriptionPage from './PrescriptionPage.jsx';
import LocationPicker from './LocationPicker.jsx';
import CartDrawer from './CartDrawer.jsx';
import OrdersPage from './OrdersPage.jsx';
import CategoriesPage from './CategoriesPage.jsx';
import ProfilePage from './ProfilePage.jsx';
import NotificationsSheet from './NotificationsSheet.jsx';
import PharmacyFinderPage from './PharmacyFinderPage.jsx';
import PaymentPage from './PaymentPage.jsx';
import OrderDeliveredPage from './OrderDeliveredPage.jsx';
import { CATEGORIES as categories, CATALOG, FEATURED_PRODUCTS as products } from './catalog.js';

const ACTIVE_ADDR_KEY = 'qwikpharma_active_address_v1';
const ORDERS_KEY = 'qwikpharma_orders_v1';

function readOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOrders(list) {
  try {
    // Strip transient blob: preview URLs before persisting to localStorage
    const serializable = list.map((o) => ({
      ...o,
      rxPreview: undefined,
      items: (o.items || []).map(({ previewUrl, ...rest }) => rest),
    }));
    localStorage.setItem(ORDERS_KEY, JSON.stringify(serializable));
  } catch {
    // ignore storage errors
  }
}
const DEFAULT_ADDRESS = {
  id: 'default',
  tag: '',
  label: 'Deoghar',
  shortArea: 'Deoghar, Jharkhand',
  fullAddress: 'Deoghar, Jharkhand, India',
  lat: 24.4823,
  lng: 86.6958,
};

function readActiveAddress() {
  try {
    const raw = localStorage.getItem(ACTIVE_ADDR_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_ADDRESS;
  } catch {
    return DEFAULT_ADDRESS;
  }
}

function Logo() {
  return (
    <div className="brand">
      <img src="/art/logo-q.png" alt="QwikPharma logo" className="brand-logo-img" />
      <div className="brand-text">
        <div className="brand-name">
          Qwik<span>Pharma</span>
        </div>
        <div className="brand-tag">
          <span>Fast. Safe. Nearby.</span>
          <svg viewBox="0 0 84 10" fill="none" className="brand-swoosh" aria-hidden="true">
            <path
              d="M2 7C26 1.8 54 1.5 82 5.2"
              stroke="#09ad4c"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M8 9C32 4.5 52 4.2 66 6.2"
              stroke="#09ad4c"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.7"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [activeTab, setActiveTab] = useState('Home');
  const [activeCategory, setActiveCategory] = useState('');
  const [notice, setNotice] = useState('');
  const [view, setView] = useState('home'); // 'home' | 'prescription' | 'finding' | 'payment' | 'orders' | 'delivered' | 'categories' | 'profile'
  const [selectedCatPage, setSelectedCatPage] = useState('All');
  const [pendingRxOrder, setPendingRxOrder] = useState(null);
  const [chosenPharmacy, setChosenPharmacy] = useState(null);
  const [deliveredOrder, setDeliveredOrder] = useState(null);
  const [orders, setOrders] = useState(() => readOrders());
  const [locationOpen, setLocationOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifUnread, setNotifUnread] = useState(true);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const [activeAddress, setActiveAddress] = useState(() => readActiveAddress());

  const handleVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Voice search is not supported in this browser.');
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => setListening(true);
      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        if (spoken) {
          setQuery(spoken);
          showToast(`Searching "${spoken}"`);
        }
      };
      recognition.onerror = () => {
        setListening(false);
        showToast('Could not hear clearly. Try typing instead.');
      };
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      showToast('Microphone unavailable right now.');
    }
  };

  const pushOrder = (newOrder) => {
    const enriched = {
      ...newOrder,
      stage: 0,
      otp: String(Math.floor(1000 + Math.random() * 9000)),
    };
    setOrders((prev) => {
      const next = [enriched, ...prev];
      saveOrders(next);
      return next;
    });
    setNotifUnread(true);
    showToast(`${enriched.id} sent to nearby pharmacies!`);
  };

  // Keep live refs so React 18 batching never misses the transition to Delivered!
  const ordersRef = useRef(orders);
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  const hasActiveOrder = orders.some((o) => (o.stage ?? 0) < 4);

  useEffect(() => {
    if (!hasActiveOrder) return undefined;
    const timer = setInterval(() => {
      const prev = ordersRef.current;
      let justDelivered = null;
      const next = prev.map((o) => {
        const cur = o.stage ?? 0;
        if (cur >= 4) return o;
        const nextStage = cur + 1;
        const updated = { ...o, stage: nextStage };
        if (nextStage === 4 && !justDelivered) justDelivered = updated;
        return updated;
      });
      ordersRef.current = next;
      setOrders(next);
      saveOrders(next);
      setNotifUnread(true);
      if (justDelivered) {
        if (viewRef.current === 'orders') {
          setDeliveredOrder(justDelivered);
          setView('delivered');
        } else {
          showToast(`${justDelivered.id} delivered successfully! 🎉`);
        }
      }
    }, 3500);
    return () => clearInterval(timer);
  }, [hasActiveOrder]);

  const advanceOrderStage = (orderId) => {
    const prev = ordersRef.current;
    let justDelivered = null;
    const next = prev.map((o) => {
      if (o.id !== orderId) return o;
      const nextStage = Math.min(4, (o.stage ?? 0) + 1);
      const updated = { ...o, stage: nextStage };
      if (nextStage === 4) justDelivered = updated;
      return updated;
    });
    ordersRef.current = next;
    setOrders(next);
    saveOrders(next);
    setNotifUnread(true);
    if (justDelivered) {
      setDeliveredOrder(justDelivered);
      setView('delivered');
    }
  };

  const handleNavClick = (name) => {
    setActiveTab(name);
    if (name === 'Home') setView('home');
    else if (name === 'Orders') setView('orders');
    else if (name === 'Categories') {
      setSelectedCatPage('All');
      setView('categories');
    } else if (name === 'Profile') {
      setView('profile');
    }
  };

  const openCategoryPage = (categoryName) => {
    setSelectedCatPage(categoryName);
    setActiveTab('Categories');
    setView('categories');
  };

  const locationDisplay =
    activeAddress?.orderFor === 'other' && activeAddress?.receiverName
      ? `${activeAddress.receiverName} · ${activeAddress.shortArea.split(',')[0]}`
      : activeAddress?.tag
      ? `${activeAddress.tag} · ${activeAddress.shortArea.split(',')[0]}`
      : activeAddress?.shortArea || 'Deoghar, Jharkhand';

  const handleSelectAddress = (addr) => {
    setActiveAddress(addr);
    try {
      localStorage.setItem(ACTIVE_ADDR_KEY, JSON.stringify(addr));
    } catch {
      // ignore storage errors
    }
    showToast(`Delivery set to ${addr.tag ? `${addr.tag} · ` : ''}${addr.shortArea}`);
  };

  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const filtered = useMemo(
    () =>
      CATALOG.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.category.toLowerCase().includes(query.toLowerCase())
      ),
    [query]
  );

  const showToast = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2200);
  };

  const add = (product) => {
    setCart((old) =>
      old.some((x) => x.id === product.id)
        ? old.map((x) => (x.id === product.id ? { ...x, qty: x.qty + 1 } : x))
        : [...old, { ...product, qty: 1 }]
    );
    showToast(`${product.name} added to cart`);
  };

  const updateCartQty = (id, delta) => {
    setCart((old) =>
      old
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const getItemQty = (id) => cart.find((x) => x.id === id)?.qty || 0;

  const openPrescriptionPage = () => {
    setView('prescription');
  };

  return (
    <div className="page-bg">
      {/* Soft top mint watercolor */}
      <div className="bg-wash-top" aria-hidden="true" />

      <main className={`app-shell ${view !== 'home' ? 'is-subpage' : ''}`}>
        {view === 'prescription' ? (
          <PrescriptionPage
            locationLabel={locationDisplay}
            onBack={() => {
              setView('home');
              setActiveTab('Home');
            }}
            onOrderCreated={(newOrder) => {
              // Immediately open Live Map & Pharmacy Discount Bidding screen!
              setPendingRxOrder(newOrder);
              setView('finding');
            }}
          />
        ) : view === 'finding' ? (
          <PharmacyFinderPage
            order={pendingRxOrder}
            activeAddress={activeAddress}
            onBack={() => setView('prescription')}
            onConfirmPharmacy={(ph) => {
              setChosenPharmacy(ph);
              setView('payment');
            }}
          />
        ) : view === 'payment' ? (
          <PaymentPage
            order={pendingRxOrder}
            pharmacy={chosenPharmacy}
            onBack={() => setView('finding')}
            onCompletePayment={(paymentLabel) => {
              const confirmedOrder = {
                ...pendingRxOrder,
                pharmacyName: chosenPharmacy.name,
                discountPct: chosenPharmacy.discountPct,
                discountAmt: chosenPharmacy.discountAmt,
                finalTotal: chosenPharmacy.finalTotal,
                paymentMethod: paymentLabel,
                stage: 1, // Pharmacy accepted & bill verified!
                otp: String(Math.floor(1000 + Math.random() * 9000)),
              };
              setOrders((prev) => {
                const next = [confirmedOrder, ...prev];
                saveOrders(next);
                return next;
              });
              setPendingRxOrder(null);
              setChosenPharmacy(null);
              setNotifUnread(true);
              setActiveTab('Orders');
              setView('orders');
              showToast(`Order placed with ${chosenPharmacy.name} (${paymentLabel})!`);
            }}
          />
        ) : view === 'delivered' ? (
          <OrderDeliveredPage
            order={deliveredOrder}
            onOrderAgain={() => setView('prescription')}
            onBackHome={() => {
              setDeliveredOrder(null);
              setView('home');
              setActiveTab('Home');
            }}
          />
        ) : view === 'orders' ? (
          <OrdersPage
            orders={orders}
            onAdvanceStage={advanceOrderStage}
            onClearOrders={() => {
              setOrders([]);
              saveOrders([]);
              showToast('Order history cleared');
            }}
            onStartRx={() => setView('prescription')}
            onShopWellness={() => {
              setView('home');
              setActiveTab('Home');
              setTimeout(() => {
                const el = document.getElementById('popular-wellness');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 80);
            }}
            onBackHome={() => {
              setView('home');
              setActiveTab('Home');
            }}
          />
        ) : view === 'categories' ? (
          <CategoriesPage
            initialCategory={selectedCatPage}
            cart={cart}
            onAdd={add}
            onUpdateQty={updateCartQty}
            onStartRx={() => setView('prescription')}
            onBackHome={() => {
              setView('home');
              setActiveTab('Home');
            }}
          />
        ) : view === 'profile' ? (
          <ProfilePage
            activeAddressLabel={locationDisplay}
            orderCount={orders.length}
            onOpenLocation={() => setLocationOpen(true)}
            onOpenOrders={() => {
              setActiveTab('Orders');
              setView('orders');
            }}
            onStartRx={() => setView('prescription')}
            onBackHome={() => {
              setView('home');
              setActiveTab('Home');
            }}
            onToast={showToast}
          />
        ) : (
          <>
        {/* TOP HEADER */}
        <header className="top-header">
          <Logo />

          {/* Desktop inline navigation (hidden on mobile) */}
          <nav className="desktop-nav" aria-label="Primary navigation">
            {[
              ['Home', Home],
              ['Categories', LayoutGrid],
              ['Orders', ClipboardList],
              ['Profile', UserRound],
            ].map(([name, Icon]) => (
              <button
                key={name}
                type="button"
                className={activeTab === name ? 'active' : ''}
                onClick={() => handleNavClick(name)}
              >
                <Icon size={16} />
                <span>{name}</span>
                {name === 'Orders' && orders.some((o) => (o.stage ?? 0) < 4) && (
                  <i className="desktop-nav-badge">
                    {orders.filter((o) => (o.stage ?? 0) < 4).length}
                  </i>
                )}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="location-pill-desktop"
              onClick={() => setLocationOpen(true)}
            >
              <MapPin size={15} fill="#08b451" color="#ffffff" />
              <span className="loc-pill-text">{locationDisplay}</span>
              <ChevronDown size={15} />
            </button>

            <button
              type="button"
              className="notification"
              aria-label="Notifications"
              onClick={() => {
                setNotifOpen(true);
                setNotifUnread(false);
              }}
            >
              <Bell size={23} strokeWidth={2.2} />
              {notifUnread && <b />}
            </button>
          </div>
        </header>

        {/* LOCATION + SUBTLE FLOATING PILL & PHARMACY ARTWORK */}
        <div className="location-search-area">
          <img
            src="/art/decor-pill.png"
            alt=""
            className="decor-pill"
            aria-hidden="true"
          />
          <img
            src="/art/decor-pharmacy.png"
            alt=""
            className="decor-pharmacy"
            aria-hidden="true"
          />

          <button
            type="button"
            className="location-row"
            onClick={() => setLocationOpen(true)}
          >
            <MapPin size={24} fill="#08b451" color="#ffffff" className="pin-icon" />
            <span className="loc-copy">
              <small>Delivering to</small>
              <strong>
                <span className="loc-row-text">{locationDisplay}</span>{' '}
                <ChevronDown size={18} strokeWidth={2.6} />
              </strong>
            </span>
          </button>

          {/* SEARCH BAR */}
          <div className="search-wrap">
            <Search size={21} className="search-icon" strokeWidth={2.2} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search medicines, brands..."
              aria-label="Search medicines, brands"
            />
            <button
              type="button"
              className={`mic ${listening ? 'listening' : ''}`}
              aria-label={listening ? 'Stop voice search' : 'Voice search'}
              onClick={handleVoiceSearch}
            >
              <Mic size={19} strokeWidth={2.3} />
            </button>
          </div>

          {query && (
            <div className="search-results">
              {filtered.length ? (
                filtered.map((p) => (
                  <button type="button" key={p.id} onClick={() => add(p)}>
                    <span>{p.name}</span>
                    <strong>₹{p.price}</strong>
                    <Plus size={16} />
                  </button>
                ))
              ) : (
                <p>No matching products found.</p>
              )}
            </div>
          )}
        </div>

        {/* HERO BANNER — SINGLE CLEAN SCOOTER BANNER */}
        <section className="hero" aria-label="Featured delivery banner">
          <div className="hero-bg-art" aria-hidden="true">
            <img src="/art/hero-scooter.png" alt="" />
          </div>

          <div className="hero-copy">
            <h1>
              Medicines at
              <br />
              your <span className="doorstep">doorstep!</span>
            </h1>
            <p>
              Order from trusted
              <br />
              local pharmacies near you.
            </p>
            <button
              type="button"
              className="primary-button"
              onClick={openPrescriptionPage}
            >
              Order Now <ArrowRight size={20} strokeWidth={2.6} />
            </button>
          </div>
        </section>

        {/* TRUST STRIP */}
        <section className="trust-strip" aria-label="Trust guarantees">
          <div>
            <span className="trust-icon-wrap">
              <ShieldCheck size={24} fill="#09ad4c" color="#e8f8ef" strokeWidth={2.2} />
            </span>
            <span>
              100% Genuine
              <br />
              Medicines
            </span>
          </div>
          <i className="trust-divider" aria-hidden="true" />
          <div>
            <Bike size={24} color="#09ad4c" strokeWidth={2.3} />
            <span>
              Fast Delivery
              <br />
              (~ 30 mins)
            </span>
          </div>
          <i className="trust-divider" aria-hidden="true" />
          <div>
            <Handshake size={24} color="#09ad4c" strokeWidth={2.2} />
            <span>
              Trusted Local
              <br />
              Pharmacies
            </span>
          </div>
        </section>

        {/* HOW WOULD YOU LIKE TO ORDER? */}
        <section className="section">
          <div className="section-heading">
            <h2>
              <i className="sec-bar" aria-hidden="true" />
              How would you like to order?
            </h2>
            <button type="button" onClick={openPrescriptionPage}>
              See All <ArrowRight size={17} strokeWidth={2.6} />
            </button>
          </div>

          <div className="order-grid">
            <button
              type="button"
              className="order-card prescription"
              onClick={openPrescriptionPage}
            >
              <div className="order-img-wrap">
                <img src="/art/order-rx.png" alt="Upload Prescription" />
              </div>
              <div className="order-card-bottom">
                <div className="order-copy">
                  <b>Upload Prescription</b>
                  <small>Rx required for medicines</small>
                </div>
                <span className="round-arrow" aria-hidden="true">
                  <ChevronRight size={18} strokeWidth={2.8} />
                </span>
              </div>
            </button>

            <button
              type="button"
              className="order-card photo"
              onClick={() => {
                const el = document.getElementById('popular-wellness');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              <div className="order-img-wrap wellness-duo">
                <img src="/art/cat-essentials.png" alt="" className="wellness-side-icon" />
                <img src="/art/prod-vitamin-d3.png" alt="Shop Wellness (No Rx)" />
              </div>
              <div className="order-card-bottom">
                <div className="order-copy">
                  <b>Shop Wellness</b>
                  <small>No Rx • Vitamins &amp; care</small>
                </div>
                <span className="round-arrow" aria-hidden="true">
                  <ChevronRight size={18} strokeWidth={2.8} />
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* EXPLORE CATEGORIES */}
        <section className="section">
          <div className="section-heading">
            <h2>
              <i className="sec-bar" aria-hidden="true" />
              Explore Categories
            </h2>
          </div>

          <div className="category-row">
            {categories.map(({ name, img, bg }) => (
              <button
                type="button"
                key={name}
                className={`category-card ${activeCategory === name ? 'chosen' : ''}`}
                style={{ background: bg }}
                onClick={() => openCategoryPage(name)}
              >
                <div className="category-img-box">
                  <img src={img} alt={name} />
                </div>
                <b>{name}</b>
              </button>
            ))}
          </div>
        </section>

        {/* POPULAR WELLNESS ESSENTIALS */}
        <section className="section" id="popular-wellness">
          <div className="section-heading">
            <h2>
              <span className="flame-emoji" aria-hidden="true">🔥</span>
              Popular Wellness Essentials
            </h2>
            <button type="button" onClick={() => openCategoryPage('Wellness')}>
              See All <ArrowRight size={17} strokeWidth={2.6} />
            </button>
          </div>

          <div className="product-grid">
            {products.map((p) => (
              <article
                className="product-card"
                key={p.id}
                style={{ background: p.cardBg }}
              >
                <div className="product-image">
                  <img src={p.image} alt={p.name} />
                </div>
                <div className="product-info">
                  <span className="discount-badge">{p.discount}</span>
                  <b>{p.name}</b>
                  <div className="price-row">
                    <strong>₹{p.price}</strong>
                    <del>₹{p.old}</del>
                  </div>
                  {getItemQty(p.id) > 0 ? (
                    <div className="card-stepper" aria-label={`Quantity for ${p.name}`}>
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQty(p.id, -1)}
                      >
                        <Minus size={14} strokeWidth={2.8} />
                      </button>
                      <span>{getItemQty(p.id)}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQty(p.id, 1)}
                      >
                        <Plus size={14} strokeWidth={2.8} />
                      </button>
                    </div>
                  ) : view === 'categories' ? (
          <CategoriesPage
            initialCategory={selectedCatPage}
            cart={cart}
            onAdd={add}
            onUpdateQty={updateCartQty}
            onStartRx={() => setView('prescription')}
            onBackHome={() => {
              setView('home');
              setActiveTab('Home');
            }}
          />
        ) : (
                    <button type="button" className="add-button" onClick={() => add(p)}>
                      Add <Plus size={14} strokeWidth={3} />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CLEAN WHITE FADE MASK BEHIND FLOATING PILL */}
        <div className="bg-wash-bottom" aria-hidden="true" />

        {/* MOBILE BOTTOM NAVIGATION */}
        <nav className="bottom-nav" aria-label="Bottom navigation">
          {[
            ['Home', Home],
            ['Categories', LayoutGrid],
            ['Orders', ClipboardList],
            ['Profile', UserRound],
          ].map(([name, Icon]) => (
            <button
              type="button"
              key={name}
              className={activeTab === name ? 'active' : ''}
              onClick={() => handleNavClick(name)}
            >
              <Icon
                size={23}
                strokeWidth={activeTab === name ? 2.4 : 2}
                fill={name === 'Home' && activeTab === 'Home' ? '#09ad4c' : 'none'}
              />
              <span>{name}</span>
              {name === 'Orders' && orders.some((o) => (o.stage ?? 0) < 4) && (
                <i className="nav-badge">
                  {orders.filter((o) => (o.stage ?? 0) < 4).length}
                </i>
              )}
            </button>
          ))}
        </nav>
          </>
        )}

        {/* FLOATING CART (visible on Home & Categories when items added) */}
        {count > 0 && (view === 'home' || view === 'categories') && (
          <button
            type="button"
            className="cart-float"
            onClick={() => setCartOpen(true)}
          >
            <ShoppingBag size={18} />
            <span>{count}</span>
            <b>₹{total}</b>
            <ArrowRight size={16} />
          </button>
        )}

        {/* TOAST */}
        {notice && (
          <div className="toast" role="status">
            <Check size={16} />
            <span>{notice}</span>
            <button type="button" aria-label="Dismiss" onClick={() => setNotice('')}>
              <X size={14} />
            </button>
          </div>
        )}

        {/* ZOMATO-STYLE LOCATION PICKER (GPS + MAP + SAVED ADDRESSES) */}
        <LocationPicker
          isOpen={locationOpen}
          activeAddress={activeAddress}
          onSelect={handleSelectAddress}
          onClose={() => setLocationOpen(false)}
        />

        {/* CART DRAWER */}
        <CartDrawer
          isOpen={cartOpen}
          cart={cart}
          locationLabel={locationDisplay}
          onChangeLocation={() => setLocationOpen(true)}
          onUpdateQty={updateCartQty}
          onPlaceOrder={(newOrder) => {
            pushOrder(newOrder);
            setCart([]);
          }}
          onClose={() => setCartOpen(false)}
        />

        {/* NOTIFICATIONS SHEET */}
        <NotificationsSheet
          isOpen={notifOpen}
          orders={orders}
          onOpenOrders={() => {
            setActiveTab('Orders');
            setView('orders');
          }}
          onClose={() => setNotifOpen(false)}
        />
      </main>
    </div>
  );
}
