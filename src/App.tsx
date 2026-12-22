import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bike,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Handshake,
  Heart,
  Home,
  LayoutGrid,
  MapPin,
  Mic,
  Plus,
  Search,
  ShieldCheck,
  User,
  Zap,
} from 'lucide-react';
import {
  CategoryIcon,
  HeroBagIllustration,
  ProductArt,
  QwikPharmaCross,
  RxClipboardArt,
  StripPhotoArt,
} from './components/ArtAssets';
import { LocationModal, OrderUploadModal } from './components/Modals';
import { CATEGORIES, WELLNESS_PRODUCTS } from './data/catalog';
import { DEFAULT_LOCATION } from './services/geoService';
import type { BottomTab, GeoLocation, OrderModalMode, PlacedOrder, ProductItem } from './types';

const ORDERS_STORAGE_KEY = 'qwikpharma_orders_new';

export function App() {
  const [activeTab, setActiveTab] = useState<BottomTab>('home');
  const [location, setLocation] = useState<GeoLocation>(DEFAULT_LOCATION);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [orderModal, setOrderModal] = useState<OrderModalMode>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductItem['category'] | 'All'>('All');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orders, setOrders] = useState<PlacedOrder[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as PlacedOrder[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  const updateCart = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const cartItems = WELLNESS_PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0);
  const cartCount = cartItems.reduce((sum, p) => sum + cart[p.id], 0);
  const cartTotal = cartItems.reduce((sum, p) => sum + p.price * cart[p.id], 0);

  const createOrder = (summary: string, type: 'rx' | 'strip' | 'wellness', total: number | null = null) => {
    const newId = `QP${Math.floor(1000 + Math.random() * 9000)}`;
    const nextOrder: PlacedOrder = {
      id: newId,
      createdAt: new Date().toISOString(),
      type,
      summary,
      total,
      status: 'Searching Shops',
      locationLabel: location.label,
    };
    setOrders((prev) => [nextOrder, ...prev]);
    setActiveTab('orders');

    setTimeout(() => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === newId
            ? {
                ...o,
                status: 'Quote Ready',
                shopName: 'Shree Baidyanath Medical Hall',
                total: total ?? 245,
              }
            : o
        )
      );
    }, 1800);
  };

  const filteredProducts = WELLNESS_PRODUCTS.filter((p) => {
    const matchesSearch =
      !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const homeWellness = searchQuery.trim()
    ? filteredProducts
    : WELLNESS_PRODUCTS.slice(0, 2);

  return (
    <>
      <div className="qp-top-bg" aria-hidden="true" />

      <div className="qp-shell">
        <div className="qp-content">
          {/* 1. BRAND HEADER (Clean desktop inline nav + exact mobile header) */}
          <header className="qp-header">
            <button type="button" className="qp-brand-wrap" onClick={() => setActiveTab('home')}>
              <QwikPharmaCross size={42} />
              <div>
                <div className="qp-brand-title">
                  <span className="qwik">qwik</span>
                  <span className="pharma">Pharma</span>
                </div>
                <div className="qp-brand-tagline">Your Health. Just Around the Corner.</div>
              </div>
            </button>

            <nav className="qp-desktop-nav" aria-label="Desktop navigation">
              <button
                type="button"
                className={`qp-desktop-tab ${activeTab === 'home' ? 'active' : ''}`}
                onClick={() => setActiveTab('home')}
              >
                <Home size={16} />
                <span>Home</span>
              </button>
              <button
                type="button"
                className={`qp-desktop-tab ${activeTab === 'categories' ? 'active' : ''}`}
                onClick={() => setActiveTab('categories')}
              >
                <LayoutGrid size={16} />
                <span>Categories</span>
              </button>
              <button
                type="button"
                className={`qp-desktop-tab ${activeTab === 'orders' ? 'active' : ''}`}
                onClick={() => setActiveTab('orders')}
              >
                <ClipboardList size={16} />
                <span>Orders</span>
              </button>
              <button
                type="button"
                className={`qp-desktop-tab ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <User size={16} />
                <span>Profile</span>
              </button>
            </nav>

            <div className="qp-header-right">
              <button
                type="button"
                className="qp-loc-desktop"
                onClick={() => setShowLocationModal(true)}
              >
                <MapPin size={16} fill="#08b451" color="#08b451" />
                <span>{location.city}</span>
                <ChevronDown size={14} strokeWidth={2.5} />
              </button>

              <button
                type="button"
                className="qp-bell-btn"
                onClick={() => setActiveTab('orders')}
                aria-label="Notifications"
              >
                <Bell size={21} strokeWidth={2} />
                <span className="qp-bell-dot" />
              </button>
            </div>
          </header>

          {/* 2. MOBILE LOCATION ROW */}
          <button type="button" className="qp-loc-row qp-loc-mobile" onClick={() => setShowLocationModal(true)}>
            <MapPin size={22} fill="#08b451" color="#08b451" />
            <div>
              <div className="qp-loc-sub">Delivering to</div>
              <div className="qp-loc-main">
                <span>{location.label}</span>
                <ChevronDown size={16} strokeWidth={2.5} />
              </div>
            </div>
          </button>

          {activeTab === 'home' && (
            <>
              {/* 3. SEARCH BAR */}
              <div className="qp-search-bar">
                <Search size={19} color="#5d7074" />
                <input
                  type="text"
                  placeholder="Search medicines, brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button
                  type="button"
                  className="qp-mic-btn"
                  aria-label="Voice search"
                  onClick={() => setOrderModal('strip')}
                >
                  <Mic size={20} strokeWidth={2.2} />
                </button>
              </div>

              {/* 4. HERO BANNER CARD */}
              <section className="qp-hero-card">
                <div className="qp-hero-left">
                  <div className="qp-delivery-pill">
                    <Zap size={13} fill="#FFD600" color="#FFD600" />
                    <span>30-Minute Delivery</span>
                  </div>
                  <h1 className="qp-hero-title">
                    Medicines at
                    <br />
                    your doorstep.
                  </h1>
                  <p className="qp-hero-sub">Order from trusted local pharmacies near you.</p>
                  <button type="button" className="qp-order-now-btn" onClick={() => setOrderModal('rx')}>
                    <span>Order Now</span>
                    <ArrowRight size={17} strokeWidth={2.5} />
                  </button>
                </div>

                <div className="qp-hero-right">
                  <HeroBagIllustration />
                </div>
              </section>

              {/* 5. TRUST STRIP */}
              <section className="qp-trust-strip" aria-label="Trust guarantees">
                <div className="qp-trust-item">
                  <ShieldCheck size={20} fill="#08b451" color="#e9f7ef" style={{ flexShrink: 0 }} />
                  <span>
                    100% Genuine
                    <br />
                    Medicines
                  </span>
                </div>
                <div className="qp-trust-item">
                  <Bike size={20} color="#08b451" strokeWidth={2.4} style={{ flexShrink: 0 }} />
                  <span>
                    Fast Delivery
                    <br />
                    (~ 30 mins)
                  </span>
                </div>
                <div className="qp-trust-item">
                  <Handshake size={20} color="#08b451" strokeWidth={2.3} style={{ flexShrink: 0 }} />
                  <span>
                    Trusted Local
                    <br />
                    Pharmacies
                  </span>
                </div>
              </section>

              {/* Carousel Dots */}
              <div className="qp-carousel-dots" aria-hidden="true">
                <span className="qp-dot active" />
                <span className="qp-dot" />
                <span className="qp-dot" />
              </div>

              {/* 6. HOW WOULD YOU LIKE TO ORDER? */}
              <section>
                <div className="qp-sec-head">
                  <h2 className="qp-sec-title">
                    <span className="qp-sec-bar" />
                    How would you like to order?
                  </h2>
                </div>

                <div className="qp-order-grid">
                  <button type="button" className="qp-order-card rx" onClick={() => setOrderModal('rx')}>
                    <RxClipboardArt />
                    <div>
                      <h3>Upload Prescription</h3>
                      <p>Take a photo or upload</p>
                    </div>
                    <span className="qp-order-chevron">
                      <ChevronRight size={17} strokeWidth={2.6} />
                    </span>
                  </button>

                  <button type="button" className="qp-order-card strip" onClick={() => setOrderModal('strip')}>
                    <StripPhotoArt />
                    <div>
                      <h3>Medicine by Photo</h3>
                      <p>Upload medicine strip</p>
                    </div>
                    <span className="qp-order-chevron">
                      <ChevronRight size={17} strokeWidth={2.6} />
                    </span>
                  </button>
                </div>
              </section>

              {/* 7. EXPLORE CATEGORIES */}
              <section>
                <div className="qp-sec-head">
                  <h2 className="qp-sec-title">
                    <span className="qp-sec-bar" />
                    Explore Categories
                  </h2>
                  <button
                    type="button"
                    className="qp-view-all"
                    onClick={() => {
                      setSelectedCategory('All');
                      setActiveTab('categories');
                    }}
                  >
                    <span>View All</span>
                    <ArrowRight size={16} />
                  </button>
                </div>

                <div className="qp-cat-row">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className="qp-cat-tile"
                      style={{ background: cat.bg }}
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setActiveTab('categories');
                      }}
                    >
                      <CategoryIcon kind={cat.kind} />
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* 8. POPULAR WELLNESS ESSENTIALS */}
              <section>
                <div className="qp-sec-head">
                  <h2 className="qp-sec-title">
                    <span aria-hidden="true">🔥</span>
                    Popular Wellness Essentials
                  </h2>
                </div>

                <div className="qp-prod-grid">
                  {homeWellness.map((item) => {
                    const qty = cart[item.id] ?? 0;
                    const fav = favorites[item.id];
                    return (
                      <div key={item.id} className="qp-prod-card">
                        <button
                          type="button"
                          className="qp-heart-btn"
                          onClick={() => setFavorites((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                          aria-label="Save item"
                        >
                          <Heart size={18} color={fav ? '#e53935' : '#5f7175'} fill={fav ? '#e53935' : 'none'} />
                        </button>

                        <div className="qp-prod-art">
                          <ProductArt art={item.art} />
                        </div>

                        <div className="qp-prod-info">
                          <div className="qp-prod-name">{item.name}</div>
                          <div className="qp-prod-sub">{item.subtitle}</div>
                          <div className="qp-prod-bottom">
                            <span className="qp-prod-price">₹{item.price}</span>
                            {qty === 0 ? (
                              <button type="button" className="qp-add-pill" onClick={() => updateCart(item.id, 1)}>
                                Add <Plus size={13} strokeWidth={3} />
                              </button>
                            ) : (
                              <div className="qp-qty-pill">
                                <button type="button" onClick={() => updateCart(item.id, -1)}>-</button>
                                <span>{qty}</span>
                                <button type="button" onClick={() => updateCart(item.id, 1)}>+</button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* CATEGORIES VIEW */}
          {activeTab === 'categories' && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="qp-sec-head" style={{ marginBottom: 0 }}>
                <h2 className="qp-sec-title">
                  <span className="qp-sec-bar" />
                  {selectedCategory === 'All' ? 'All Categories' : selectedCategory}
                </h2>
              </div>

              <div className="qp-cat-row">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className="qp-cat-tile"
                    style={{
                      background: cat.bg,
                      borderColor: selectedCategory === cat.id ? '#08b451' : 'rgba(255,255,255,0.85)',
                    }}
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    <CategoryIcon kind={cat.kind} />
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>

              <div className="qp-prod-grid qp-prod-grid-cat">
                {filteredProducts.map((item) => {
                  const qty = cart[item.id] ?? 0;
                  return (
                    <div key={item.id} className="qp-prod-card">
                      <div className="qp-prod-art">
                        <ProductArt art={item.art} />
                      </div>
                      <div className="qp-prod-info">
                        <div className="qp-prod-name">{item.name}</div>
                        <div className="qp-prod-sub">{item.subtitle}</div>
                        <div className="qp-prod-bottom">
                          <span className="qp-prod-price">₹{item.price}</span>
                          {qty === 0 ? (
                            <button type="button" className="qp-add-pill" onClick={() => updateCart(item.id, 1)}>
                              Add <Plus size={13} strokeWidth={3} />
                            </button>
                          ) : (
                            <div className="qp-qty-pill">
                              <button type="button" onClick={() => updateCart(item.id, -1)}>-</button>
                              <span>{qty}</span>
                              <button type="button" onClick={() => updateCart(item.id, 1)}>+</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ORDERS VIEW */}
          {activeTab === 'orders' && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="qp-sec-title">
                <span className="qp-sec-bar" />
                Your Orders ({orders.length})
              </h2>
              {orders.length === 0 ? (
                <div className="qp-card-white" style={{ textAlign: 'center', padding: '36px 20px' }}>
                  <ClipboardList size={38} color="#8ba2a6" style={{ margin: '0 auto 10px' }} />
                  <h3 style={{ fontSize: 16, fontWeight: 800 }}>No orders yet</h3>
                  <p style={{ fontSize: 13, color: '#5d7074', margin: '6px 0 16px' }}>
                    Upload a prescription or medicine strip to order in 30 minutes.
                  </p>
                  <button type="button" className="qp-primary-btn" style={{ maxWidth: 240 }} onClick={() => setOrderModal('rx')}>
                    Upload Prescription
                  </button>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="qp-card-white" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 14 }}>#{order.id} • {order.shopName ?? 'Finding nearby shop'}</strong>
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#046c37', background: '#dcf5e6', padding: '4px 10px', borderRadius: 999 }}>
                        {order.status}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: '#2f5152' }}>{order.summary}</div>
                    <div style={{ fontSize: 12, color: '#5d7074' }}>
                      {order.locationLabel} {order.total ? `• ₹${order.total}` : ''}
                    </div>
                  </div>
                ))
              )}
            </section>
          )}

          {/* PROFILE VIEW */}
          {activeTab === 'profile' && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="qp-sec-title">
                <span className="qp-sec-bar" />
                Your Profile
              </h2>
              <div className="qp-card-white" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#e7f7ee', color: '#08b451', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={26} />
                </div>
                <div>
                  <strong style={{ fontSize: 16 }}>Guest Customer</strong>
                  <div style={{ fontSize: 12.5, color: '#5d7074' }}>{location.label}</div>
                </div>
              </div>
              <button type="button" className="qp-card-white" style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onClick={() => setShowLocationModal(true)}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>Saved Delivery Area (2–5 km GPS)</span>
                <ChevronRight size={18} color="#08b451" />
              </button>
              <button type="button" className="qp-card-white" style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onClick={() => setActiveTab('orders')}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>Order History &amp; Monthly Refills</span>
                <ChevronRight size={18} color="#08b451" />
              </button>
            </section>
          )}
        </div>
      </div>

      {/* FLOATING CART CHECKOUT BAR */}
      {cartCount > 0 && (
        <div className="qp-cart-float">
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>
              {cartCount} item{cartCount > 1 ? 's' : ''} • ₹{cartTotal}
            </div>
            <div style={{ fontSize: 11, color: '#b4e8cb' }}>30-min delivery from local shop</div>
          </div>
          <button
            type="button"
            className="qp-cart-checkout-btn"
            onClick={() => {
              const summary = cartItems.map((p) => `${p.name} × ${cart[p.id]}`).join(', ');
              createOrder(summary, 'wellness', cartTotal);
              setCart({});
            }}
          >
            Order Now →
          </button>
        </div>
      )}

      {/* 9. FIXED BOTTOM NAVIGATION BAR (EXACT 4 TABS) */}
      <nav className="qp-bottom-nav" aria-label="Bottom navigation">
        <button type="button" className={`qp-nav-tab ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>
          <Home size={22} fill={activeTab === 'home' ? '#08b451' : 'none'} />
          <span>Home</span>
        </button>
        <button type="button" className={`qp-nav-tab ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>
          <LayoutGrid size={22} />
          <span>Categories</span>
        </button>
        <button type="button" className={`qp-nav-tab ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
          <ClipboardList size={22} />
          <span>Orders</span>
        </button>
        <button type="button" className={`qp-nav-tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
          <User size={22} />
          <span>Profile</span>
        </button>
      </nav>

      {/* MODALS */}
      {showLocationModal && (
        <LocationModal
          current={location}
          onSelect={setLocation}
          onClose={() => setShowLocationModal(false)}
        />
      )}

      {orderModal && (
        <OrderUploadModal
          mode={orderModal}
          location={location}
          onClose={() => setOrderModal(null)}
          onPlaceOrder={(summary, type) => createOrder(summary, type)}
        />
      )}
    </>
  );
}

export default App;
