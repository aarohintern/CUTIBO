
// OWNER: Aiswarya. Storefront header, footer, and layout.

import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Heart, Menu, ShoppingBag, User, X } from 'lucide-react';

import api from '../shared/api';
import { useAuth } from '../shared/AuthContext';
import { useCart } from './CartContext';
import ProductSearch from './ProductSearch';

import './StoreLayout.css';

export default function StoreLayout() {
  const { user, logout } = useAuth();
  const { count, wishlistCount } = useCart();

  const [cats, setCats] = useState([]);
  const [open, setOpen] = useState(false);

  const { pathname } = useLocation();

  useEffect(() => {
    api.get('/categories')
      .then((r) => setCats(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  const links = (
    <>
      <NavLink to="/" end className="store-nav-link" onClick={() => setOpen(false)}>
        Home
      </NavLink>
      <NavLink to="/dresses" className="store-nav-link" onClick={() => setOpen(false)}>
        Dresses
      </NavLink>
      <NavLink to="/toys" className="store-nav-link" onClick={() => setOpen(false)}>
        Toys
      </NavLink>
      <NavLink to="/accessories" className="store-nav-link" onClick={() => setOpen(false)}>
        Accessories
      </NavLink>
      <NavLink to="/essentials" className="store-nav-link" onClick={() => setOpen(false)}>
        Essentials
      </NavLink>
      <NavLink to="/shop" className="store-nav-link" onClick={() => setOpen(false)}>
        Shop All
      </NavLink>
      <NavLink
        to="/gallery"
        className="store-nav-link"
        onClick={() => setOpen(false)}
      >
        Gallery
      </NavLink>
    </>
  );

  return (
    <div className="store-layout">
      <div className="announcement-bar">
        <div className="announcement-track">
          <span>✦ NEW ARRIVALS ARE HERE</span>
          <span>♡ LITTLE STYLES, BIG SMILES</span>
          <span>✦ SHOP BOYS & GIRLS</span>
          <span>♡ TOYS & BABY ESSENTIALS</span>
          <span>✦ FREE SHIPPING ABOVE ₹999</span>
          <span>♡ LITTLE STYLES, BIG SMILES</span>
        </div>
      </div>

      <header className="store-header">
        <div className="store-header-inner">

          <button
            className="store-mobile-toggle"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>

          <Link to="/" className="store-wordmark">
            <img
              src="/images/cutibo.png"
              alt=""
              className="store-logo-img"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
            <span className="store-wordmark-text">
              CUTIBO
              <span>THE LITTLE LUXURY BOUTIQUE</span>
            </span>
          </Link>

          <nav
            className={`store-navigation${open ? ' is-open' : ''}`}
            aria-label="Main navigation"
          >
            {links}

            {user && (
              <div className="store-mobile-account-links">
                <Link to="/profile" onClick={() => setOpen(false)}>
                  My account
                </Link>

                {user.role !== 'customer' && (
                  <Link to="/admin" onClick={() => setOpen(false)}>
                    Admin
                  </Link>
                )}

                <button onClick={() => {
                  logout();
                  setOpen(false);
                }}>
                  Log out
                </button>
              </div>
            )}
          </nav>

          <div className="store-header-actions">
            <ProductSearch compact />

            {user ? (
              <div className="store-account-links">
                <Link to="/profile">My account</Link>

                {user.role !== 'customer' && (
                  <Link to="/admin">Admin</Link>
                )}

                <button onClick={logout}>Log out</button>
              </div>
            ) : (
              <Link to="/login" className="store-sign-in" aria-label="Sign in">
                <User size={19} />
                <span>Sign in</span>
              </Link>
            )}

            <Link
              to="/wishlist"
              className="store-header-icon"
              aria-label="Wishlist"
            >
              <Heart size={24} strokeWidth={1.8} />
              {wishlistCount > 0 && (
                <span className="store-header-badge">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="store-header-icon"
              aria-label="Cart"
            >
              <ShoppingBag size={24} strokeWidth={1.8} />
              {count > 0 && (
                <span className="store-header-badge">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <main className="store-main">
        <Outlet />
      </main>

      <footer className="store-footer">
        <div className="store-footer-inner">
          <div className="store-footer-about">
            <Link to="/" className="store-footer-logo-wrap">
              <img
                src="/images/cutibo.png"
                alt="Cutibo"
                className="store-footer-logo"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <p className="store-footer-brand">CUTIBO</p>
            </Link>
            <p className="store-footer-desc">
              Premium kids wear, toys and baby essentials, curated with love in Kerala.
            </p>
          </div>

          <div>
            <p className="store-footer-heading">Shop</p>
            <ul className="store-footer-links">
              <li><Link to="/shop">All products</Link></li>
              {cats.map((c) => (
                <li key={c.id}>
                  <Link to={`/shop?category=${c.slug}`}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="store-footer-heading">Account</p>
            <ul className="store-footer-links">
              <li><Link to="/cart">Shopping cart</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
              <li><Link to="/orders">My orders</Link></li>
              <li><Link to={user ? '/profile' : '/login'}>{user ? 'My profile' : 'Sign in'}</Link></li>
              <li><Link to="/admin/login">Admin / Staff portal</Link></li>
            </ul>
          </div>

          <div>
            <p className="store-footer-heading">Care & Delivery</p>
            <p className="store-footer-desc">
              Free shipping on orders above ₹999. Cash on delivery available across India.
            </p>
          </div>
        </div>

        <p className="store-footer-copy">
          © {new Date().getFullYear()} Cutibo Kids Bay · The Little Luxury Boutique.
        </p>
      </footer>
    </div>
  );
}
