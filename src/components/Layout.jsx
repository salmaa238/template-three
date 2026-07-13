import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import CartDrawer from './CartDrawer.jsx';
import BottomNav from './BottomNav.jsx';
import PWAStatus from './PWAStatus.jsx';
import CallWaiterButton from './CallWaiterButton.jsx';
import SplashLoader from './SplashLoader.jsx';
import { useRestaurant } from '../api/hooks.js';
import { applyThemeFromRestaurant } from '../api/theme.js';

const HIDE_BOTTOM_NAV_ON = [
  '/qr',
  '/order-success',
  '/login',
  '/register',
  '/logout',
  '/table',
];

function setMetaName(name, content) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function Layout() {
  const { pathname } = useLocation();
  const { data: restaurant, loading } = useRestaurant();
  const hideBottomNav = HIDE_BOTTOM_NAV_ON.some((p) => pathname.startsWith(p));
  const manifestUrlRef = useRef(null);

  // Re-paint the CSS brand palette whenever the restaurant payload changes.
  useEffect(() => {
    applyThemeFromRestaurant(restaurant);
  }, [restaurant]);

  useEffect(() => {
    if (restaurant?.name) {
      document.title = restaurant.name;
    }
  }, [restaurant?.name]);

  useEffect(() => {
    if (!restaurant?.logo) return;
    const head = document.head;
    head.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="mask-icon"]').forEach((el) => el.remove());
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.href = restaurant.logo;
    head.appendChild(icon);
    const apple = document.createElement('link');
    apple.rel = 'apple-touch-icon';
    apple.href = restaurant.logo;
    head.appendChild(apple);
  }, [restaurant?.logo]);

  // Personalise the installed-app identity: the iOS home-screen title and a
  // runtime PWA manifest built from the tenant's name + logo, so installing the
  // site adds "<Restaurant> app" with the right icon (instead of the template
  // defaults). Falls back to the bundled icons when no logo is uploaded.
  useEffect(() => {
    if (!restaurant) return;
    const name = restaurant.name || '';

    if (name) {
      setMetaName('apple-mobile-web-app-title', name);
      setMetaName('application-name', name);
    }

    const icon192 = restaurant.logo || '/icons/icon-192.png';
    const icon512 = restaurant.logo || '/icons/icon-512.png';
    const themeColor =
      document.querySelector('meta[name="theme-color"]')?.getAttribute('content') || '#111827';

    const manifest = {
      name: name || 'Order Online',
      short_name: name || 'Order',
      description: name || 'Order Online',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      orientation: 'portrait',
      background_color: '#ffffff',
      theme_color: themeColor,
      icons: [
        { src: icon192, sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: icon512, sizes: '512x512', type: 'image/png', purpose: 'any' },
      ],
    };

    const url = URL.createObjectURL(
      new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' })
    );
    let link = document.querySelector('link[rel="manifest"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'manifest');
      document.head.appendChild(link);
    }
    link.setAttribute('href', url);

    // Release the previous blob URL (keep the current one live for the browser).
    if (manifestUrlRef.current) URL.revokeObjectURL(manifestUrlRef.current);
    manifestUrlRef.current = url;
  }, [restaurant?.name, restaurant?.logo]);

  // Block first paint of the app until the restaurant data lands. After the
  // initial load the data is cached, so subsequent reloads skip the splash.
  if (!restaurant && loading) {
    return <SplashLoader restaurant={restaurant} />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className={`flex-1 ${hideBottomNav ? '' : 'pb-20 md:pb-0'}`}>
        <Outlet />
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
      <CartDrawer />
      {!hideBottomNav && <BottomNav />}
      <CallWaiterButton />
      <PWAStatus />
    </div>
  );
}
