import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useRestaurant, useStorefrontMode } from '../api/hooks.js';
import { Icon, Icons } from './Icons.jsx';
import LanguageToggle from './LanguageToggle.jsx';

function BrandMark({ restaurant, t }) {
  // Show the uploaded logo when available, otherwise a single-letter monogram
  // (kept as a safe fallback while the API call is in flight or empty).
  if (restaurant?.logo) {
    return (
      <div className="grid h-9 w-9 flex-shrink-0 place-content-center overflow-hidden rounded-full bg-white ring-1 ring-ink-100">
        <img
          src={restaurant.logo}
          alt={restaurant.name || ''}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }
  return (
    <div className="grid h-9 w-9 flex-shrink-0 place-content-center rounded-full bg-brand-600 font-display text-lg font-bold text-white">
      {(restaurant?.name?.[0] || t('brand.letter') || '').toUpperCase()}
    </div>
  );
}

export default function Navbar() {
  const { itemCount, setDrawerOpen } = useCart();
  const { digitalMenu } = useStorefrontMode();
  const { t } = useT();
  const { customer, isAuthenticated, bootstrapping } = useAuth();
  const { data: restaurant } = useRestaurant();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const navigate = useNavigate();

  const mainLinks = [
    { to: '/', label: t('nav.menu') },
    { to: '/book-table', label: t('nav.reservations') },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ];

  // Account dropdown changes based on auth state.
  const accountLinks = bootstrapping
    ? []
    : isAuthenticated
      ? [
          { to: '/orders',    label: t('nav.myOrders') },
          { to: '/bookings',  label: t('nav.myBookings') },
          { to: '/addresses', label: t('nav.addresses') },
          { to: '/profile',   label: t('nav.profile') },
          { to: '/logout',    label: t('nav.signOut'), separator: true },
        ]
      : [
          { to: '/login',    label: t('login.signIn') },
          { to: '/register', label: t('register.createAccount') },
        ];

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const initials = (() => {
    const name = customer?.name || '';
    if (!name) return null;
    const parts = name.trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || null;
  })();

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
          <div className="flex items-center gap-2">
            <button
              className="md:hidden btn-ghost !p-2"
              onClick={() => setOpen(true)}
              aria-label={t('nav.open')}
            >
              <Icon d={Icons.menu} />
            </button>
            <Link to="/" className="flex items-center gap-2">
              <BrandMark restaurant={restaurant} t={t} />
              <div>
                <div className="font-display text-lg font-bold leading-none">
                  {restaurant?.name || ''}
                </div>
                <div className="text-[11px] uppercase tracking-widest text-ink-500">
                  {restaurant?.tagline || ''}
                </div>
              </div>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {mainLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-700 hover:bg-ink-100'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <LanguageToggle />
            <div className="relative hidden md:block">
              <button
                className="btn-ghost !p-1.5"
                onClick={() => setAccountOpen((v) => !v)}
                aria-label={t('nav.account')}
              >
                {isAuthenticated && initials ? (
                  <span className="grid h-8 w-8 place-content-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                    {initials}
                  </span>
                ) : (
                  <Icon d={Icons.user} />
                )}
              </button>
              {accountOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setAccountOpen(false)}
                  />
                  <div className="absolute end-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-ink-100 bg-white shadow-soft">
                    {isAuthenticated && (
                      <div className="border-b border-ink-100 px-4 py-3">
                        <div className="text-xs text-ink-500">{t('nav.account')}</div>
                        <div className="truncate font-semibold">
                          {customer?.name || customer?.phone || customer?.email || ''}
                        </div>
                      </div>
                    )}
                    {accountLinks.map((l) => (
                      <button
                        key={l.to}
                        onClick={() => {
                          setAccountOpen(false);
                          navigate(l.to);
                        }}
                        className={`block w-full px-4 py-2.5 text-start text-sm text-ink-700 hover:bg-ink-100 ${
                          l.separator ? 'border-t border-ink-100' : ''
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            {!digitalMenu && (
              <button
                className="relative btn-ghost !p-2 hidden md:inline-flex"
                onClick={() => setDrawerOpen(true)}
                aria-label={t('nav.cart')}
              >
                <Icon d={Icons.bag} />
                {itemCount > 0 && (
                  <span className="absolute -end-0.5 -top-0.5 grid h-5 min-w-[20px] place-content-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                    {itemCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <div
            className="absolute inset-0 bg-ink-900/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside
            className="absolute start-0 top-0 flex h-full w-[88vw] max-w-[340px] flex-col bg-white shadow-2xl"
            style={{
              paddingTop: 'env(safe-area-inset-top)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
          >
            <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
              <Link
                to="/"
                onClick={() => setOpen(false)}
                className="flex min-w-0 items-center gap-2.5"
              >
                <BrandMark restaurant={restaurant} t={t} />
                <div className="min-w-0">
                  <div className="truncate font-display text-base font-bold leading-tight">
                    {restaurant?.name || ''}
                  </div>
                  <div className="truncate text-[10px] uppercase tracking-widest text-ink-500">
                    {restaurant?.tagline || ''}
                  </div>
                </div>
              </Link>
              <button
                className="grid h-9 w-9 flex-shrink-0 place-content-center rounded-full text-ink-700 hover:bg-ink-100"
                onClick={() => setOpen(false)}
                aria-label={t('common.close')}
              >
                <Icon d={Icons.close} className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                  {t('nav.browse')}
                </div>
                <LanguageToggle />
              </div>
              <div className="space-y-1">
                {mainLinks.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    end={l.to === '/'}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-xl px-4 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-brand-50 text-brand-700'
                          : 'text-ink-700 hover:bg-ink-100'
                      }`
                    }
                  >
                    {l.label}
                  </NavLink>
                ))}
              </div>

              <div className="my-4 h-px bg-ink-100" />

              <div className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                {t('nav.account')}
              </div>
              {isAuthenticated && (
                <div className="mb-2 rounded-xl bg-ink-50 px-3 py-2 text-sm">
                  <div className="text-xs text-ink-500">{t('profile.title')}</div>
                  <div className="truncate font-semibold">
                    {customer?.name || customer?.phone || customer?.email || ''}
                  </div>
                </div>
              )}
              <div className="space-y-1 pb-4">
                {accountLinks.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className={`block rounded-xl px-4 py-2.5 text-sm text-ink-700 hover:bg-ink-100 ${
                      l.separator ? 'mt-2 border-t border-ink-100 pt-3' : ''
                    }`}
                  >
                    {l.label}
                  </NavLink>
                ))}
              </div>
            </div>

            <div className="flex-shrink-0 border-t border-ink-100 bg-ink-50 px-5 py-3 text-[11px] text-ink-500">
              © {new Date().getFullYear()} {restaurant?.name || ''}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
