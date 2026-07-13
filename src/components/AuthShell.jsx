import { Link } from 'react-router-dom';
import { Icon, Icons } from './Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useRestaurant } from '../api/hooks.js';

export default function AuthShell({ title, subtitle, children, footer }) {
  const { t } = useT();
  const { data: restaurant } = useRestaurant();

  const name    = restaurant?.name    || '';
  const tagline = restaurant?.tagline || '';
  const address = restaurant?.address || '';
  const phone   = restaurant?.phone   || '';

  return (
    <section className="relative min-h-[calc(100vh-64px)] overflow-hidden bg-gradient-to-br from-brand-50 via-white to-ink-50">
      <div className="absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-200/40 via-transparent to-transparent" />
      <div className="relative mx-auto grid max-w-5xl gap-6 px-4 py-10 md:grid-cols-[1.1fr_1fr] md:px-8 md:py-16">
        <aside className="hidden flex-col justify-between rounded-3xl bg-ink-900 p-8 text-white md:flex">
          <Link to="/" className="flex items-center gap-3">
            <BrandMark restaurant={restaurant} t={t} size="lg" />
            <div>
              <div className="font-display text-lg font-bold leading-none">
                {name}
              </div>
              <div className="text-[11px] uppercase tracking-widest text-white/60">
                {tagline}
              </div>
            </div>
          </Link>

          <div className="my-8 space-y-5">
            <Bullet icon={Icons.bag} label={t('orders.title')} />
            <Bullet icon={Icons.calendar} label={t('bookings.title')} />
            <Bullet icon={Icons.pin} label={t('addresses.title')} />
            <Bullet icon={Icons.star} label={t('home.reviews')} />
          </div>

          {(address || phone) && (
            <div className="space-y-2 rounded-2xl bg-white/5 p-4 text-sm text-white/80">
              {address && <div className="font-medium text-white">{address}</div>}
              {phone && (
                <div className="flex items-center gap-2 text-xs">
                  <Icon d={Icons.phone} className="h-3.5 w-3.5" />
                  {phone}
                </div>
              )}
            </div>
          )}
        </aside>

        <div className="card relative overflow-hidden">
          <Link
            to="/"
            className="absolute end-4 top-4 z-10 grid h-9 w-9 place-content-center rounded-full text-ink-500 hover:bg-ink-100"
            aria-label={t('common.close')}
          >
            <Icon d={Icons.close} className="h-4 w-4" />
          </Link>

          <div className="border-b border-ink-100 px-7 py-6 md:px-8">
            <div className="flex items-center gap-3 md:hidden">
              <BrandMark restaurant={restaurant} t={t} />
              <div className="font-display text-base font-bold">{name}</div>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold md:mt-0">
              {title}
            </h1>
            <p className="mt-1 text-sm text-ink-500">{subtitle}</p>
          </div>

          <div className="px-7 py-6 md:px-8">{children}</div>

          {footer && (
            <div className="border-t border-ink-100 bg-ink-50 px-7 py-4 text-center text-sm text-ink-700 md:px-8">
              {footer}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function BrandMark({ restaurant, t, size = 'md' }) {
  const dim = size === 'lg' ? 'h-11 w-11' : 'h-10 w-10';
  const text = size === 'lg' ? 'text-xl' : 'text-lg';

  if (restaurant?.logo) {
    return (
      <div className={`grid ${dim} flex-shrink-0 place-content-center overflow-hidden rounded-full bg-white ring-1 ring-white/20`}>
        <img
          src={restaurant.logo}
          alt={restaurant.name || ''}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }
  return (
    <div className={`grid ${dim} flex-shrink-0 place-content-center rounded-full bg-brand-600 font-display ${text} font-bold text-white`}>
      {(restaurant?.name?.[0] || t('brand.letter') || '').toUpperCase()}
    </div>
  );
}

function Bullet({ icon, label }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-9 w-9 place-content-center rounded-xl bg-white/10">
        <Icon d={icon} className="h-4 w-4" />
      </div>
      <div className="text-sm text-white/85">{label}</div>
    </div>
  );
}
