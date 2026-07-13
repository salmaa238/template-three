import { Link } from 'react-router-dom';
import { Icon, Icons } from './Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useRestaurant } from '../api/hooks.js';

export default function Footer() {
  const { t } = useT();
  const { data: restaurant } = useRestaurant();

  const name    = restaurant?.name    || '';
  const address = restaurant?.address || '';
  const phone   = restaurant?.phone   || '';
  const email   = restaurant?.email   || '';

  const cols = [
    {
      title: t('footer.order'),
      links: [
        { to: '/', label: t('nav.menu') },
        // "Table ordering" is promoted to a primary action in the hero header
        // (Order from Table button) rather than buried in the footer.
        { to: '/orders', label: t('footer.myOrders') },
      ],
    },
    {
      title: t('footer.visit'),
      links: [
        { to: '/book-table', label: t('footer.bookTable') },
        { to: '/bookings', label: t('footer.myBookings') },
        { to: '/contact', label: t('nav.contact') },
      ],
    },
    {
      title: t('footer.company'),
      links: [
        { to: '/about', label: t('footer.aboutUs') },
        { to: '/terms', label: t('footer.terms') },
        { to: '/privacy', label: t('footer.privacy') },
        { to: '/refund', label: t('footer.refund') },
        { to: '/shipping', label: t('footer.shipping') },
      ],
    },
  ];

  return (
    <footer className="mt-16 border-t border-ink-100 bg-ink-900 text-ink-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4 md:px-8">
        <div>
          <div className="flex items-center gap-2">
            {restaurant?.logo ? (
              <div className="grid h-10 w-10 flex-shrink-0 place-content-center overflow-hidden rounded-full bg-white ring-1 ring-white/20">
                <img
                  src={restaurant.logo}
                  alt={name}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="grid h-10 w-10 place-content-center rounded-full bg-brand-600 text-white font-display font-bold">
                {(name[0] || t('brand.letter') || '').toUpperCase()}
              </div>
            )}
            <div className="font-display text-xl font-bold text-white">
              {name}
            </div>
          </div>
          <p className="mt-4 text-sm text-ink-100/70">{t('footer.story')}</p>
          <div className="mt-5 space-y-2 text-sm text-ink-100/80">
            {address && (
              <div className="flex items-center gap-2">
                <Icon d={Icons.pin} className="h-4 w-4" />
                {address}
              </div>
            )}
            {phone && (
              <div className="flex items-center gap-2">
                <Icon d={Icons.phone} className="h-4 w-4" />
                {phone}
              </div>
            )}
            {email && (
              <div className="flex items-center gap-2">
                <Icon d={Icons.mail} className="h-4 w-4" />
                {email}
              </div>
            )}
          </div>
        </div>

        {cols.map((c) => (
          <div key={c.title}>
            <div className="mb-4 text-xs font-semibold uppercase tracking-widest text-ink-100/60">
              {c.title}
            </div>
            <ul className="space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-ink-100/80 hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-4 py-5 text-xs text-ink-100/60 md:flex-row md:px-8">
          <div>
            © {new Date().getFullYear()} {name}. {t('footer.rights')}
          </div>
          <div>{t('footer.madeWithCare')}</div>
        </div>
      </div>
    </footer>
  );
}
