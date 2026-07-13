// Horizontal scrolling banner of active offers. Pulls /offers and shows each
// card with a discount badge + a peek at the eligible items. Tapping a card
// scrolls the menu down so the customer can see the items it applies to.

import { useT } from '../i18n/LanguageContext.jsx';
import { useOffers } from '../api/hooks.js';
import { Icon, Icons } from './Icons.jsx';

export default function OffersStrip() {
  const { t } = useT();
  const { data, loading } = useOffers();
  const offers = data || [];

  if (loading && offers.length === 0) return null;
  if (offers.length === 0) return null;

  const onTap = (offer) => {
    // Scroll to the menu section so the items the offer applies to are
    // immediately visible. The Home page already has `#menu`.
    const target = document.getElementById('menu');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 md:px-8">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-brand-600">
            {t('offers.eyebrow', 'Today')}
          </div>
          <h2 className="font-display text-2xl font-bold md:text-3xl">
            {t('offers.title', 'Offers for you')}
          </h2>
        </div>
        <div className="hidden text-xs text-ink-500 md:block">
          {t('offers.swipeHint', 'Swipe to see more')}
        </div>
      </div>

      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 md:-mx-8 md:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} onTap={() => onTap(offer)} t={t} />
        ))}
      </div>
    </section>
  );
}

function OfferCard({ offer, onTap, t }) {
  const headline =
    offer.type === 'percentage'
      ? `${Math.round(offer.value)}% ${t('offers.off', 'OFF')}`
      : `E£${offer.value.toFixed(2)} ${t('offers.off', 'OFF')}`;

  const previewItems = (offer.items || []).slice(0, 3);
  const extraCount = Math.max(0, (offer.items_count || 0) - previewItems.length);

  return (
    <button
      type="button"
      onClick={onTap}
      className="group relative flex w-[280px] flex-shrink-0 flex-col overflow-hidden rounded-2xl border border-ink-100 bg-gradient-to-br from-brand-600 to-brand-700 text-white text-start shadow-soft transition hover:scale-[1.01] hover:shadow-lg sm:w-[320px]"
    >
      {/* Decorative thumbnails */}
      <div className="flex h-32 items-end justify-end gap-2 overflow-hidden p-3 sm:h-36">
        {previewItems.length === 0 ? (
          <div className="absolute inset-0 grid place-content-center text-white/20">
            <Icon d={Icons.bag} className="h-16 w-16" />
          </div>
        ) : (
          previewItems.map((it, i) => (
            <div
              key={it.id}
              className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border-2 border-white/30 bg-white/10 shadow-md"
              style={{ transform: `rotate(${(i - 1) * 5}deg)` }}
            >
              {it.image ? (
                <img
                  src={it.image}
                  alt={it.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-content-center text-white/60">
                  <Icon d={Icons.bag} className="h-6 w-6" />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Discount badge */}
      <div className="absolute start-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-700 shadow">
        {headline}
      </div>

      <div className="bg-white/10 p-4 backdrop-blur-sm">
        <div className="line-clamp-1 font-display text-base font-bold">
          {offer.name}
        </div>
        <div className="mt-1 text-xs text-white/80">
          {offer.items_count > 0
            ? t('offers.appliesTo', 'On {n} item(s)').replace('{n}', offer.items_count)
            : t('offers.storeWide', 'On everything')}
          {extraCount > 0 ? ` · +${extraCount}` : ''}
        </div>
      </div>
    </button>
  );
}
