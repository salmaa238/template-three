import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api, useOrder } from '../api/hooks.js';

export default function Reorder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, isRtl } = useT();
  const { addItem, setDrawerOpen, setOrderType, orderType } = useCart();
  const { isAuthenticated, bootstrapping } = useAuth();
  const { data: original } = useOrder(id);

  const [lines, setLines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!bootstrapping && !isAuthenticated) navigate('/login');
  }, [bootstrapping, isAuthenticated, navigate]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    api.reorder(id)
      .then((res) => {
        if (cancelled) return;
        const data = res?.data || {};
        if (data.order_type) {
          const mapped =
            String(data.order_type).toLowerCase().includes('deliv')
              ? 'delivery'
              : String(data.order_type).toLowerCase().includes('pickup')
                ? 'pickup'
                : 'dinein';
          setOrderType(mapped);
        }
        setLines(
          (data.items || []).map((it, idx) => ({
            id: `${it.menu_item_id}_${idx}`,
            menuItemId: it.menu_item_id,
            variationId: it.menu_item_variation_id || null,
            qty: it.qty || 1,
            note: it.note || '',
            include: true,
          }))
        );
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  const orderTypes = [
    { id: 'dinein', label: t('cart.dinein'), icon: Icons.table },
    { id: 'pickup', label: t('cart.pickup'), icon: Icons.store },
    { id: 'delivery', label: t('cart.delivery'), icon: Icons.truck },
  ];

  const toggleInclude = (idx) =>
    setLines((ls) => ls.map((l, i) => (i === idx ? { ...l, include: !l.include } : l)));
  const setQty = (idx, delta) =>
    setLines((ls) =>
      ls.map((l, i) => (i === idx ? { ...l, qty: Math.max(1, l.qty + delta) } : l))
    );

  // Map menu item IDs to display info if we have original.items with prices/names.
  const lookup = new Map();
  (original?.items || []).forEach((it) => {
    if (!lookup.has(it.menu_item_id)) lookup.set(it.menu_item_id, it);
  });

  const decorated = lines.map((l) => {
    const meta = lookup.get(l.menuItemId) || {};
    return {
      ...l,
      name: meta.name || `#${l.menuItemId}`,
      price: Number(meta.price || 0),
    };
  });

  const selected = decorated.filter((l) => l.include);
  const subtotal = selected.reduce((s, l) => s + l.price * l.qty, 0);

  const addAllToCart = () => {
    selected.forEach((l) => {
      addItem({
        key: `${l.menuItemId}|reorder|${l.qty}|${l.note || ''}`,
        id: l.menuItemId,
        variationId: l.variationId,
        name: l.name,
        image: undefined,
        variation: null,
        modifiers: [],
        note: l.note || `${t('reorder.eyebrowPrefix')} ${original?.formatted || id}`,
        unitPrice: l.price,
        qty: l.qty,
      });
    });
    setDrawerOpen(true);
    navigate('/');
  };

  return (
    <>
      <PageHeader
        eyebrow={`${t('reorder.eyebrowPrefix')} ${original?.formatted || id || ''}`}
        title={t('reorder.title')}
        subtitle={t('reorder.subtitle')}
      >
        <button onClick={() => navigate(-1)} className="btn-outline !py-2 !text-sm">
          <Icon d={isRtl ? Icons.chevronRight : Icons.chevronLeft} className="h-4 w-4" />{' '}
          {t('common.back')}
        </button>
      </PageHeader>

      <section className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="card overflow-hidden">
            <div className="border-b border-ink-100 px-5 py-4">
              <div className="font-display text-lg font-semibold">
                {t('reorder.itemsFrom')} {original?.formatted || id || ''}
              </div>
              <div className="text-xs text-ink-500">
                {t('reorder.originallyOn')} {original?.date || '—'}
              </div>
            </div>
            {loading ? (
              <div className="p-10 text-center text-ink-500">…</div>
            ) : decorated.length === 0 ? (
              <div className="p-10 text-center text-ink-500">{t('orders.noneSub')}</div>
            ) : (
              <ul className="divide-y divide-ink-100">
                {decorated.map((l, idx) => (
                  <li key={l.id} className={`flex gap-4 p-4 ${!l.include ? 'opacity-50' : ''}`}>
                    <div className="h-20 w-20 flex-shrink-0 rounded-xl bg-ink-100" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-medium">{l.name}</div>
                          <div className="text-sm text-brand-700">
                            E£{l.price.toFixed(2)} {t('common.eachShort')}
                          </div>
                        </div>
                        <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-500">
                          <input
                            type="checkbox"
                            checked={l.include}
                            onChange={() => toggleInclude(idx)}
                            className="h-4 w-4 rounded text-brand-600 focus:ring-brand-400"
                          />
                          {t('reorder.include')}
                        </label>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-1 rounded-full border border-ink-200 p-0.5">
                          <button
                            onClick={() => setQty(idx, -1)}
                            disabled={!l.include}
                            className="grid h-8 w-8 place-content-center rounded-full hover:bg-ink-100 disabled:opacity-40"
                          >
                            <Icon d={Icons.minus} className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-sm font-medium">{l.qty}</span>
                          <button
                            onClick={() => setQty(idx, 1)}
                            disabled={!l.include}
                            className="grid h-8 w-8 place-content-center rounded-full hover:bg-ink-100 disabled:opacity-40"
                          >
                            <Icon d={Icons.plus} className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="font-semibold text-brand-700">
                          E£{(l.price * l.qty).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="border-t border-ink-100 bg-ink-50 px-5 py-3 text-xs text-ink-500">
              {t('reorder.wantNew')}{' '}
              <Link to="/" className="font-medium text-brand-700 hover:underline">
                {t('reorder.browseFull')}
              </Link>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="card p-5">
              <div className="label">{t('cart.orderType')}</div>
              <div className="grid grid-cols-3 gap-2">
                {orderTypes.map((ty) => (
                  <button
                    key={ty.id}
                    onClick={() => setOrderType(ty.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-medium transition ${
                      orderType === ty.id
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-ink-200 text-ink-700 hover:border-ink-500'
                    }`}
                  >
                    <Icon d={ty.icon} className="h-5 w-5" />
                    {ty.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="card p-5">
              <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-500">
                {t('reorder.summary')}
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-700">
                  {selected.length}{' '}
                  {selected.length === 1 ? t('common.item') : t('common.items')}
                </span>
                <span className="font-medium">E£{subtotal.toFixed(2)}</span>
              </div>
              <button
                onClick={addAllToCart}
                disabled={selected.length === 0}
                className="btn-primary mt-5 w-full !py-3 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t('common.addToCart')}
              </button>
              <p className="mt-2 text-center text-[11px] text-ink-500">
                {t('reorder.reviewPay')}
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
