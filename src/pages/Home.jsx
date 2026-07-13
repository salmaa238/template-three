import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MenuItemCard, { ItemModal } from '../components/MenuItemCard.jsx';
import OffersStrip from '../components/OffersStrip.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useCategories, useMenu, useRestaurant, useStorefrontMode } from '../api/hooks.js';

export default function Home() {
  const { t } = useT();
  const { data: restaurant } = useRestaurant();
  const { data: categories, loading: catLoading } = useCategories();
  const { data: menuItems, loading: menuLoading, error: menuError } = useMenu();

  const [activeCat, setActiveCat] = useState('all');
  const [query, setQuery] = useState('');
  const [openItem, setOpenItem] = useState(null);
  const { orderType, setOrderType } = useCart();
  const { orderingEnabled, isOrderTypeEnabled } = useStorefrontMode();
  const navigate = useNavigate();

  // Adapt API menu items to the shape MenuItemCard / ItemModal expects.
  const items = useMemo(
    () =>
      (menuItems || []).map((m) => ({
        id: m.id,
        categoryId: m.category_id,
        name: m.name,
        description: m.description || '',
        price: Number(m.price) || 0,
        image: m.image,
        tags: (m.tags || []).map((tag) => t('tags.' + tag, tag)),
        variations: m.variations || [],
        modifiers: m.modifiers || [],
        modifier_groups: m.modifier_groups || [],
        offers: m.offers || [],
        bestOffer: m.best_offer || null,
      })),
    [menuItems, t]
  );

  const decoratedCategories = categories || [];

  const visible = useMemo(() => {
    let list = items;
    if (activeCat !== 'all')
      list = list.filter((m) => String(m.categoryId) === String(activeCat));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.description || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [activeCat, query, items]);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          {restaurant?.header?.type === 'image' && restaurant?.header?.images?.length > 0 ? (
            <img
              src={restaurant.header.images[0].url}
              alt={restaurant.header.images[0].alt || restaurant?.name || ''}
              className="h-full w-full object-cover"
            />
          ) : restaurant?.hero_image ? (
            <img
              src={restaurant.hero_image}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-r from-ink-900/85 via-ink-900/60 to-ink-900/30" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-28">
          <div className="max-w-2xl text-white">
            <div className="chip bg-white/15 text-white backdrop-blur">
              <Icon d={Icons.star} className="h-3.5 w-3.5" /> {t('home.reviews')}
            </div>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight md:text-6xl">
              {restaurant?.name || t('home.heroTitle1')}
            </h1>
            <p className="mt-4 max-w-lg text-white/80 md:text-lg">
              {restaurant?.header?.type === 'text' && restaurant?.header?.text
                ? restaurant.header.text
                : restaurant?.tagline || t('home.heroSubtitle')}
            </p>

            {orderingEnabled && (
              <div className="mt-6 flex flex-col items-start gap-3">
                {/* Dine-in is no longer a generic pill: it's a standalone action
                    that routes to the table-selection deck, so every dine-in
                    order is bound to a table. */}
                {isOrderTypeEnabled('dinein') && (
                  <button
                    onClick={() => navigate('/table')}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink-900 shadow hover:bg-white/90"
                  >
                    <Icon d={Icons.table} className="h-4 w-4" />
                    {t('table.orderFromTable')}
                  </button>
                )}

                {/* Off-premise fulfillment toggles (Pickup / Delivery). */}
                <div className="inline-flex rounded-full bg-white/10 p-1 backdrop-blur">
                  {[
                    { id: 'pickup', label: t('cart.pickup'), icon: Icons.store },
                    { id: 'delivery', label: t('cart.delivery'), icon: Icons.truck },
                  ]
                    .filter((typ) => isOrderTypeEnabled(typ.id))
                    .map((typ) => (
                      <button
                        key={typ.id}
                        onClick={() => setOrderType(typ.id)}
                        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                          orderType === typ.id
                            ? 'bg-white text-ink-900'
                            : 'text-white/80 hover:text-white'
                        }`}
                      >
                        <Icon d={typ.icon} className="h-4 w-4" />
                        {typ.label}
                      </button>
                    ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#menu" className="btn-primary">{orderingEnabled ? t('home.browseMenu') : t('home.viewMenu')}</a>
              <button
                onClick={() => navigate('/book-table')}
                className="btn-outline !border-white/30 !bg-white/10 !text-white hover:!bg-white/20"
              >
                {t('home.reserveTable')}
              </button>
            </div>
          </div>
        </div>
      </section>

      <OffersStrip />

      <section id="menu" className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              {t('home.todaysMenu')}
            </div>
            <h2 className="section-title mt-1">{t('home.whatCraving')}</h2>
          </div>
          <div className="relative w-full max-w-sm">
            <Icon
              d={Icons.search}
              className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('home.searchPlaceholder')}
              className="input ps-10"
            />
          </div>
        </div>

        <div className="sticky top-[64px] z-30 -mx-4 mt-6 bg-ink-50/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveCat('all')}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${
                activeCat === 'all'
                  ? 'border-ink-900 bg-ink-900 text-white'
                  : 'border-ink-200 bg-white text-ink-700 hover:border-ink-500'
              }`}
            >
              {t('home.allItems')}
            </button>
            {decoratedCategories.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCat(c.id)}
                className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${
                  String(activeCat) === String(c.id)
                    ? 'border-ink-900 bg-ink-900 text-white'
                    : 'border-ink-200 bg-white text-ink-700 hover:border-ink-500'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {menuError && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {menuError.message}
          </div>
        )}

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(menuLoading || catLoading) && items.length === 0 && (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="aspect-[4/3] bg-ink-100" />
                <div className="p-4 space-y-2">
                  <div className="h-4 w-1/2 bg-ink-100 rounded" />
                  <div className="h-3 w-3/4 bg-ink-100 rounded" />
                </div>
              </div>
            ))
          )}
          {visible.map((m) => (
            <MenuItemCard key={m.id} item={m} onOpen={setOpenItem} />
          ))}
          {!menuLoading && visible.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-ink-200 p-10 text-center text-ink-500">
              {t('home.noMatch')}
            </div>
          )}
        </div>
      </section>

      {openItem && <ItemModal item={openItem} onClose={() => setOpenItem(null)} />}
    </>
  );
}
