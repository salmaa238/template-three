import { NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useStorefrontMode } from '../api/hooks.js';
import { useT } from '../i18n/LanguageContext.jsx';
import { Icon, Icons } from './Icons.jsx';

export default function BottomNav() {
  const { itemCount, setDrawerOpen } = useCart();
  const { digitalMenu } = useStorefrontMode();
  const { t } = useT();

  const tabs = [
    { to: '/', label: t('nav.menu'), icon: Icons.store, end: true },
    { to: '/bookings', label: t('nav.bookings'), icon: Icons.calendar },
    { to: '/orders', label: t('nav.orders'), icon: Icons.bag },
    { to: '/profile', label: t('nav.account'), icon: Icons.user },
  ];

  // Digital-menu mode: no cart FAB — just the navigation tabs.
  if (digitalMenu) {
    return (
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 backdrop-blur md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Primary"
      >
        <div className="mx-auto grid max-w-md grid-cols-4">
          {tabs.map((tab) => (
            <TabLink key={tab.to} {...tab} />
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 backdrop-blur md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Primary"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {tabs.slice(0, 2).map((tab) => (
          <TabLink key={tab.to} {...tab} />
        ))}

        <button
          onClick={() => setDrawerOpen(true)}
          className="relative -mt-6 flex flex-col items-center justify-end pb-1.5"
          aria-label={t('nav.cart')}
        >
          <span className="grid h-14 w-14 place-content-center rounded-full bg-brand-600 text-white shadow-lg ring-4 ring-white">
            <Icon d={Icons.bag} className="h-6 w-6" />
            {itemCount > 0 && (
              <span className="absolute end-3 top-0 grid h-5 min-w-[20px] place-content-center rounded-full bg-ink-900 px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </span>
          <span className="mt-0.5 text-[10px] font-medium text-ink-700">
            {t('nav.cart')}
          </span>
        </button>

        {tabs.slice(2).map((tab) => (
          <TabLink key={tab.to} {...tab} />
        ))}
      </div>
    </nav>
  );
}

function TabLink({ to, label, icon, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-medium transition ${
          isActive ? 'text-brand-700' : 'text-ink-500 hover:text-ink-900'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`grid h-7 w-7 place-content-center rounded-xl ${
              isActive ? 'bg-brand-50 text-brand-700' : ''
            }`}
          >
            <Icon d={icon} className="h-5 w-5" />
          </span>
          {label}
        </>
      )}
    </NavLink>
  );
}
