// OWNER: Aiswarya. Customer account dashboard.
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  DoorOpen,
  Heart,
  Info,
  MapPin,
  PackageCheck,
  RefreshCw,
  UserRound,
} from 'lucide-react';
import api, { errMsg } from '../shared/api';
import { useAuth } from '../shared/AuthContext';
import { money, useCart } from './CartContext';
import { Img } from './ui';
import './Profile.css';

const sections = [
  { id: 'profile', label: 'My Profile', icon: UserRound },
  { id: 'orders', label: 'My Orders', icon: PackageCheck },
  { id: 'saved', label: 'Saved Items', icon: Heart },
  { id: 'addresses', label: 'My Addresses', icon: MapPin },
];

const productLink = (item) => item.source === 'static'
  ? `/static-product/${item.storeCategory}/${item.product_id}`
  : item.slug
    ? `/product/${item.slug}`
    : '/shop';

function getOrderAddresses(orders) {
  const seen = new Set();
  const addresses = [];

  for (const order of orders || []) {
    const address = order.shipping_address;
    if (!address || typeof address !== 'object') continue;

    const key = [
      address.line1,
      address.city,
      address.state,
      address.pincode,
      address.phone,
    ].map((part) => String(part || '').trim().toLowerCase()).join('|');

    if (!key.replace(/\|/g, '')) continue;
    if (seen.has(key)) continue;

    seen.add(key);
    addresses.push({ ...address, order_no: order.order_no });
  }

  return addresses;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-IN', { dateStyle: 'medium' });
}

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const { wishlist } = useCart();
  const navigate = useNavigate();
  const [activeSectionId, setActiveSectionId] = useState('profile');
  const [account, setAccount] = useState(null);
  const [orders, setOrders] = useState(null);
  const [profileError, setProfileError] = useState('');
  const [ordersError, setOrdersError] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [editForm, setEditForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveMsg, setSaveMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!user) return undefined;

    let active = true;
    setProfileLoading(true);
    setOrdersLoading(true);
    setProfileError('');
    setOrdersError('');

    api.get('/auth/me')
      .then(({ data }) => {
        if (!active) return;
        if (data?.user?.id) {
          setAccount(data.user);
          setEditForm({ name: data.user.name || '', phone: data.user.phone || '' });
        } else setProfileError('Your account details could not be refreshed.');
      })
      .catch((error) => {
        if (active) setProfileError(errMsg(error));
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });

    api.get('/orders/mine')
      .then(({ data }) => {
        if (!active) return;
        if (Array.isArray(data)) setOrders(data);
        else setOrdersError('Order history could not be loaded.');
      })
      .catch((error) => {
        if (active) setOrdersError(errMsg(error));
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, retry]);

  const addresses = useMemo(() => getOrderAddresses(orders), [orders]);

  if (!user) return <Navigate to="/login?next=/profile" replace />;

  const profile = account || user;
  const initials = (profile.name || profile.email || 'C')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const activeSection = sections.find((section) => section.id === activeSectionId);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const retryLoading = () => setRetry((current) => current + 1);

  const renderLoadError = (error) => (
    <div className="profile-alert" role="alert">
      <span>{error}</span>
      <button type="button" onClick={retryLoading}>
        <RefreshCw size={15} aria-hidden="true" />
        Try again
      </button>
    </div>
  );

  return (
    <main className="profile-page">
      <header className="profile-hero">
        <div className="profile-breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span>My Account</span>
        </div>
        <span className="profile-eyebrow">YOUR LITTLE CORNER</span>
        <h1>My Account</h1>
        <p>Everything you love and need, thoughtfully kept together.</p>
      </header>

      <div className="profile-layout">
        <aside className="profile-sidebar" aria-label="Account navigation">
          <div className="profile-identity">
            <span className="profile-avatar" aria-hidden="true">{initials}</span>
            <div className="profile-identity-copy">
              <strong>{profile.name || 'CUTIBO customer'}</strong>
              <span>{profile.email}</span>
            </div>
          </div>

          <nav className="profile-section-nav" aria-label="Account sections">
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                className={`profile-nav-button${activeSectionId === id ? ' is-active' : ''}`}
                aria-current={activeSectionId === id ? 'page' : undefined}
                onClick={() => setActiveSectionId(id)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
                {id === 'saved' && wishlist.length > 0 && (
                  <span className="profile-nav-count">{wishlist.length}</span>
                )}
              </button>
            ))}
            <button type="button" className="profile-nav-button profile-logout" onClick={handleLogout}>
              <DoorOpen size={18} aria-hidden="true" />
              <span>Log out</span>
            </button>
          </nav>

          <p className="profile-sidebar-note">
            A little luxury, made personal.
          </p>
        </aside>

        <section className="profile-panel" aria-labelledby="profile-panel-title">
          <div className="profile-panel-heading">
            <div>
              <span className="profile-eyebrow">{activeSection.label}</span>
              <h2 id="profile-panel-title">
                {activeSection.id === 'profile' ? 'Your account details' : activeSection.label}
              </h2>
            </div>
            {activeSection.id === 'orders' && (
              <Link className="profile-text-link" to="/orders">
                Full order history <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
            {activeSection.id === 'saved' && (
              <Link className="profile-text-link" to="/wishlist">
                Manage wishlist <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
          </div>

          {activeSection.id === 'profile' && (
            <div className="profile-section-content">
              {profileError && renderLoadError(profileError)}
              {profileLoading && <p className="profile-loading" role="status">Refreshing your account details…</p>}

              <dl className="profile-details">
                <div>
                  <dt>Full name</dt>
                  <dd>{profile.name || 'Not provided'}</dd>
                </div>
                <div>
                  <dt>Email address</dt>
                  <dd>{profile.email || 'Not provided'}</dd>
                </div>
                <div>
                  <dt>Phone number</dt>
                  <dd>{profile.phone || 'Not provided'}</dd>
                </div>
                <div>
                  <dt>Account type</dt>
                  <dd>{profile.role ? profile.role[0].toUpperCase() + profile.role.slice(1) : 'Customer'}</dd>
                </div>
              </dl>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSavingProfile(true);
                  setSaveMsg({ type: '', text: '' });
                  try {
                    const updated = await updateProfile(editForm);
                    setAccount(updated);
                    setSaveMsg({ type: 'ok', text: 'Your profile details have been updated.' });
                  } catch (err) {
                    setSaveMsg({ type: 'err', text: errMsg(err) });
                  } finally {
                    setSavingProfile(false);
                  }
                }}
                className="mt-6 rounded-2xl border border-[#EEDDE2] bg-[#FFF9F6] p-5"
              >
                <h3 className="font-display text-xl font-semibold text-[#342832]">Edit profile details</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-[#342832]">
                    Full name
                    <input
                      required
                      minLength={2}
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#EEDDE2] bg-white px-3.5 py-2.5 text-sm text-[#342832] focus:border-brand focus:outline-none"
                    />
                  </label>
                  <label className="block text-sm font-medium text-[#342832]">
                    Phone number
                    <input
                      type="tel"
                      placeholder="10-digit mobile number"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#EEDDE2] bg-white px-3.5 py-2.5 text-sm text-[#342832] focus:border-brand focus:outline-none"
                    />
                  </label>
                </div>
                {saveMsg.text && (
                  <p role={saveMsg.type === 'err' ? 'alert' : 'status'} className={`mt-3 text-sm ${saveMsg.type === 'err' ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {saveMsg.text}
                  </p>
                )}
                <button
                  disabled={savingProfile}
                  className="mt-4 rounded-full bg-[#342832] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-brand disabled:opacity-60"
                >
                  {savingProfile ? 'Saving…' : 'Save changes'}
                </button>
              </form>
            </div>
          )}

          {activeSection.id === 'orders' && (
            <div className="profile-section-content">
              {ordersError && renderLoadError(ordersError)}
              {ordersLoading && <p className="profile-loading" role="status">Loading your orders…</p>}
              {!ordersLoading && !ordersError && orders?.length === 0 && (
                <div className="profile-empty">
                  <PackageCheck size={26} aria-hidden="true" />
                  <h3>Your order story starts here</h3>
                  <p>Orders you place with CUTIBO will appear here.</p>
                  <Link to="/our-collections" className="profile-primary-button">Explore collections</Link>
                </div>
              )}
              {!ordersLoading && !ordersError && orders?.length > 0 && (
                <div className="profile-order-list">
                  {orders.slice(0, 5).map((order) => {
                    const itemCount = Array.isArray(order.items)
                      ? order.items.reduce((sum, item) => sum + Number(item.qty || 0), 0)
                      : 0;

                    return (
                      <article className="profile-order-card" key={order.id}>
                        <div className="profile-order-top">
                          <div>
                            <span className="profile-order-label">Order</span>
                            <h3>{order.order_no || order.id}</h3>
                          </div>
                          <span className={`profile-order-status status-${order.status || 'placed'}`}>
                            {String(order.status || 'placed').replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="profile-order-meta">
                          <span>{formatDate(order.created_at)}</span>
                          <span>{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
                          <strong>{money(order.total)}</strong>
                        </div>
                      </article>
                    );
                  })}
                  <Link to="/orders" className="profile-secondary-button">View all orders</Link>
                </div>
              )}
            </div>
          )}

          {activeSection.id === 'saved' && (
            <div className="profile-section-content">
              {wishlist.length === 0 ? (
                <div className="profile-empty">
                  <Heart size={26} aria-hidden="true" />
                  <h3>Your saved items will live here</h3>
                  <p>Tap the heart on anything you love to keep it close.</p>
                  <Link to="/our-collections" className="profile-primary-button">Find a favourite</Link>
                </div>
              ) : (
                <div className="profile-saved-list">
                  {wishlist.slice(0, 4).map((item) => (
                    <article
                      className="profile-saved-card"
                      key={`${item.source === 'static' ? item.storeCategory : 'catalog'}-${item.product_id}-${item.size || ''}`}
                    >
                      <Link to={productLink(item)} className="profile-saved-image">
                        <Img src={item.image} name={item.name} className="profile-saved-img" />
                      </Link>
                      <div className="profile-saved-info">
                        <span>{item.category || 'CUTIBO favourite'}</span>
                        <h3><Link to={productLink(item)}>{item.name}</Link></h3>
                        <strong>{money(item.price)}</strong>
                      </div>
                      <Link to={productLink(item)} className="profile-saved-view" aria-label={`View ${item.name}`}>
                        <ArrowRight size={18} aria-hidden="true" />
                      </Link>
                    </article>
                  ))}
                  {wishlist.length > 4 && (
                    <p className="profile-list-note">Showing 4 of {wishlist.length} saved items.</p>
                  )}
                </div>
              )}
            </div>
          )}

          {activeSection.id === 'addresses' && (
            <div className="profile-section-content">
              {ordersError && renderLoadError(ordersError)}
              {ordersLoading && <p className="profile-loading" role="status">Checking your previous deliveries…</p>}
              {!ordersLoading && !ordersError && addresses.length > 0 && (
                <>
                  <div className="profile-notice">
                    <Info size={19} aria-hidden="true" />
                    <div>
                      <strong>Previous delivery addresses</strong>
                      <p>These are taken from your real orders. A saved address book is not available yet.</p>
                    </div>
                  </div>
                  <div className="profile-address-list">
                    {addresses.map((address, index) => (
                      <article className="profile-address-card" key={`${address.order_no || 'order'}-${index}`}>
                        <div className="profile-address-icon"><MapPin size={19} aria-hidden="true" /></div>
                        <div>
                          <h3>{address.full_name || 'Delivery address'}</h3>
                          <p>{address.line1}</p>
                          <p>{[address.city, address.state, address.pincode].filter(Boolean).join(', ')}</p>
                          {address.phone && <span>{address.phone}</span>}
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
              {!ordersLoading && !ordersError && addresses.length === 0 && (
                <div className="profile-empty">
                  <MapPin size={26} aria-hidden="true" />
                  <h3>No previous delivery addresses</h3>
                  <p>Addresses from completed orders will be listed here. Managing saved addresses needs an address-book API.</p>
                  <Link to="/orders" className="profile-secondary-button">View orders</Link>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
