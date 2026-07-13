import { useMemo, useState } from 'react';
import { Icon, Icons } from './Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStorefrontMode } from '../api/hooks.js';
import { useT } from '../i18n/LanguageContext.jsx';

export default function MenuItemCard({ item, onOpen }) {
  const { t } = useT();
  const { digitalMenu } = useStorefrontMode();
  const offer = item.bestOffer;
  const discountLabel = offer
    ? offer.type === 'percentage'
      ? `${Math.round(offer.value)}% ${t('offers.off', 'OFF')}`
      : `E£${Number(offer.value).toFixed(2)} ${t('offers.off', 'OFF')}`
    : null;
  const finalPrice = offer && offer.final_price != null ? offer.final_price : item.price;

  return (
    <article
      className="card group relative cursor-pointer overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg"
      onClick={() => onOpen(item)}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-100">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {item.tags?.length > 0 && (
          <div className="absolute start-3 top-3 flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="chip bg-white/95 text-ink-900 shadow-sm backdrop-blur"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        {discountLabel && (
          <div
            className="absolute end-3 top-3 flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow"
            title={offer.offer_name || t('offers.off', 'OFF')}
          >
            <Icon d={Icons.star} className="h-3.5 w-3.5" />
            {discountLabel}
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-ink-900">
            {item.name}
          </h3>
          <div className="whitespace-nowrap text-end">
            {offer ? (
              <>
                <div className="text-base font-semibold text-brand-700">
                  E£{Number(finalPrice).toFixed(2)}
                </div>
                <div className="text-xs text-ink-500 line-through">
                  E£{item.price.toFixed(2)}
                </div>
              </>
            ) : (
              <div className="text-base font-semibold text-brand-700">
                E£{item.price.toFixed(2)}
              </div>
            )}
          </div>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-ink-500">
          {item.description}
        </p>
        {/* In digital-menu mode (ordering disabled) the card is a catalog entry
            only: tapping it opens details + ingredients, with no add-to-cart. */}
        {!digitalMenu && (
          <button
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-4 py-2 text-sm font-medium text-white hover:bg-ink-700"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(item);
            }}
          >
            <Icon d={Icons.plus} className="h-4 w-4" /> {t('common.addToCart')}
          </button>
        )}
      </div>
    </article>
  );
}

export function ItemModal({ item, onClose }) {
  const { addItem, setDrawerOpen } = useCart();
  const { digitalMenu } = useStorefrontMode();
  const { t } = useT();
  const [variation, setVariation] = useState(
    item?.variations?.[0]?.name || null
  );

  // Modifier groups (with selection rules) — the new shape. Fall back to the
  // flat `modifiers` array if the API didn't ship groups.
  const groups = useMemo(() => {
    if (item?.modifier_groups?.length) return item.modifier_groups;
    if (!item?.modifiers?.length) return [];
    // Build synthetic groups from the flat list (group by group_id).
    const map = new Map();
    item.modifiers.forEach((m) => {
      const gid = m.group_id ?? '_';
      if (!map.has(gid)) {
        map.set(gid, { id: gid, name: '', allow_multiple_selection: true, is_required: false, options: [] });
      }
      map.get(gid).options.push({ id: m.id, name: m.name, price: m.price });
    });
    return Array.from(map.values());
  }, [item]);

  // selected option IDs per group: { [groupId]: number[] }
  const [selected, setSelected] = useState(() => {
    const init = {};
    (item?.modifier_groups || []).forEach((g) => {
      const pre = (g.options || []).filter((o) => o.is_preselected).map((o) => o.id);
      init[g.id] = pre;
    });
    return init;
  });

  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');

  if (!item) return null;

  const offer = item.bestOffer;
  const varDelta =
    item.variations?.find((v) => v.name === variation)?.delta ?? 0;

  // Sum of all selected modifier prices across all groups.
  const selectedOptions = groups.flatMap((g) =>
    (g.options || []).filter((o) => (selected[g.id] || []).includes(o.id))
  );
  const modSum = selectedOptions.reduce((s, o) => s + Number(o.price || 0), 0);

  const basePrice = item.price + varDelta;
  let unitPrice = basePrice + modSum;
  let originalUnit = unitPrice;
  let unitSaving = 0;

  if (offer) {
    const discountedBase = offer.type === 'percentage'
      ? Math.max(0, basePrice * (1 - Number(offer.value) / 100))
      : Math.max(0, basePrice - Number(offer.value));
    unitPrice = +(discountedBase + modSum).toFixed(2);
    unitSaving = +(basePrice - discountedBase).toFixed(2);
  }

  const discountLabel = offer
    ? offer.type === 'percentage'
      ? `${Math.round(offer.value)}% ${t('offers.off', 'OFF')}`
      : `E£${Number(offer.value).toFixed(2)} ${t('offers.off', 'OFF')}`
    : null;

  const toggleOption = (group, optionId) => {
    const allowMulti = !!group.allow_multiple_selection;
    setSelected((prev) => {
      const current = prev[group.id] || [];
      let next;
      if (allowMulti) {
        next = current.includes(optionId)
          ? current.filter((x) => x !== optionId)
          : [...current, optionId];
      } else {
        // Single-select: tapping the already-selected option deselects it
        // only when the group isn't required.
        if (current.includes(optionId)) {
          next = group.is_required ? current : [];
        } else {
          next = [optionId];
        }
      }
      return { ...prev, [group.id]: next };
    });
  };

  // Required-but-empty groups block "Add" so we don't ship invalid orders.
  const incompleteRequired = groups.some(
    (g) => g.is_required && (selected[g.id]?.length ?? 0) === 0
  );

  const add = () => {
    if (incompleteRequired) return;
    const modifierOptionIds = Object.values(selected).flat();
    const modifierObjects = selectedOptions.map((o) => ({
      id: o.id,
      name: o.name,
      price: Number(o.price || 0),
    }));
    const key = `${item.id}|${variation || ''}|${[...modifierOptionIds].sort().join(',')}|${note}`;
    addItem({
      key,
      id: item.id,
      name: item.name,
      image: item.image,
      variation,
      modifiers: modifierObjects,
      modifierOptionIds,
      note,
      unitPrice,
      originalUnitPrice: originalUnit,
      offerId: offer?.offer_id ?? null,
      offerName: offer?.offer_name ?? null,
      qty,
    });
    onClose();
    setDrawerOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      <div className="absolute inset-0 bg-ink-900/60" onClick={onClose} />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-t-3xl bg-white md:rounded-3xl">
        <button
          onClick={onClose}
          className="absolute end-4 top-4 z-10 grid h-9 w-9 place-content-center rounded-full bg-white/90 text-ink-900 shadow"
        >
          <Icon d={Icons.close} className="h-4 w-4" />
        </button>
        <div className="aspect-[16/9] w-full overflow-hidden bg-ink-100 md:aspect-[16/7]">
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold">{item.name}</h2>
              <p className="mt-1 text-sm text-ink-500">{item.description}</p>
              {discountLabel && (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-700">
                  <Icon d={Icons.star} className="h-3.5 w-3.5" />
                  {discountLabel}
                  {offer?.offer_name && (
                    <span className="ms-1 truncate font-medium normal-case tracking-normal text-brand-700/80">
                      · {offer.offer_name}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="text-end">
              {offer ? (
                <>
                  <div className="text-xl font-bold text-brand-700">
                    E£{(basePrice - unitSaving).toFixed(2)}
                  </div>
                  <div className="text-xs text-ink-500 line-through">
                    E£{basePrice.toFixed(2)}
                  </div>
                </>
              ) : (
                <div className="text-xl font-bold text-brand-700">
                  E£{basePrice.toFixed(2)}
                </div>
              )}
            </div>
          </div>

          {item.variations?.length > 0 && (
            <div className="mt-6">
              <div className="label">{t('item.chooseVariation')}</div>
              <div className="flex flex-wrap gap-2">
                {item.variations.map((v) => (
                  <button
                    key={v.name}
                    onClick={() => setVariation(v.name)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      variation === v.name
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-ink-200 bg-white hover:border-ink-500'
                    }`}
                  >
                    {v.name}
                    {v.delta ? (
                      <span className="ms-1 text-ink-500">
                        +E£{v.delta.toFixed(2)}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          )}

          {groups.map((group) => {
            const allowMulti = !!group.allow_multiple_selection;
            const required = !!group.is_required;
            const current = selected[group.id] || [];
            return (
              <div key={group.id} className="mt-6">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="label">
                    {group.name || t('item.addOns')}
                    {required && <span className="ms-1 text-red-500">*</span>}
                  </div>
                  <div className="text-[11px] text-ink-500">
                    {allowMulti
                      ? t('item.pickAny', 'Pick any')
                      : t('item.pickOne', 'Pick one')}
                  </div>
                </div>
                <div className="space-y-2">
                  {(group.options || []).map((opt) => {
                    const isSelected = current.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-2.5 transition ${
                          isSelected
                            ? 'border-brand-600 bg-brand-50'
                            : 'border-ink-200 hover:bg-ink-50'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type={allowMulti ? 'checkbox' : 'radio'}
                            name={`group-${group.id}`}
                            checked={isSelected}
                            onChange={() => toggleOption(group, opt.id)}
                            className={`h-4 w-4 text-brand-600 focus:ring-brand-400 ${
                              allowMulti ? 'rounded' : ''
                            }`}
                          />
                          <span className="text-sm">{opt.name}</span>
                        </span>
                        <span className="text-sm text-ink-500">
                          {Number(opt.price) > 0
                            ? `+E£${Number(opt.price).toFixed(2)}`
                            : t('common.free')}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="mt-6">
            <div className="label">{t('item.specialInstructions')}</div>
            <textarea
              className="input min-h-[80px] resize-none"
              placeholder={t('item.specialPlaceholder')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>

        {/* Ordering controls are removed in digital-menu mode — the modal then
            shows item details + ingredients only, with no checkout path. */}
        {!digitalMenu && (
          <div className="flex items-center justify-between gap-4 border-t border-ink-100 bg-white p-4 md:p-6">
            <div className="flex items-center gap-1 rounded-full border border-ink-200 p-1">
              <button
                className="grid h-9 w-9 place-content-center rounded-full text-ink-700 hover:bg-ink-100"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Icon d={Icons.minus} className="h-4 w-4" />
              </button>
              <span className="w-8 text-center font-medium">{qty}</span>
              <button
                className="grid h-9 w-9 place-content-center rounded-full text-ink-700 hover:bg-ink-100"
                onClick={() => setQty((q) => q + 1)}
              >
                <Icon d={Icons.plus} className="h-4 w-4" />
              </button>
            </div>
            <button
              onClick={add}
              disabled={incompleteRequired}
              className="btn-primary flex-1 disabled:opacity-60"
            >
              {t('item.addFor')} E£{(unitPrice * qty).toFixed(2)}
              {unitSaving > 0 && (
                <span className="ms-2 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-medium">
                  {t('offers.youSave', 'Save')} E£{(unitSaving * qty).toFixed(2)}
                </span>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
