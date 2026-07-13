import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon, Icons } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useOrder } from '../api/hooks.js';

// Map a status key from the server's status_flow to a tracker icon.
const STATUS_ICON = {
  placed:              'check',
  confirmed:           'check',
  preparing:           'clock',
  food_ready:          'bag',
  ready_for_pickup:    'bag',
  picked_up:           'truck',
  out_for_delivery:    'truck',
  reached_destination: 'pin',
  delivered:           'bag',
  served:              'bag',
  cancelled:           'close',
};

// Once a server-side order reaches one of these statuses there's nothing
// more for the kitchen/courier to do, so polling can stop.
const TERMINAL_STATUSES = new Set(['delivered', 'completed', 'paid', 'cancelled']);

export default function OrderSuccess() {
  const { t } = useT();
  const [params] = useSearchParams();
  const table = params.get('table');
  const orderId = params.get('order_id') || params.get('id');
  const paymobResult = params.get('paymob'); // 'success' | 'failed' | null

  // Track the latest status across renders so we can drop polling as soon
  // as the order is delivered/cancelled/etc. — without that, each `order`
  // change would re-evaluate pollMs and could keep polling forever on a
  // transient empty payload.
  const [terminal, setTerminal] = useState(false);
  const { data: fetchedOrder, loading, reload } = useOrder(orderId, {
    pollMs: terminal ? 0 : 5000,
  });

  // Guests have no Bearer token, so GET /orders/{id} returns 401. The cart
  // stashes the create-order response under `order:<id>` so we can still show
  // the items list here. Falls back to the fetched copy whenever it lands.
  const cachedOrder = useMemo(() => {
    if (!orderId) return null;
    try {
      const raw = sessionStorage.getItem(`order:${orderId}`);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }, [orderId]);

  const order = fetchedOrder || cachedOrder;

  // Stop polling once the backend reports a terminal status. We don't
  // restart polling on status regressions — Zad's flow only moves forward.
  useEffect(() => {
    const raw = String(fetchedOrder?.status ?? fetchedOrder?.order_status ?? '').toLowerCase();
    if (raw && TERMINAL_STATUSES.has(raw)) setTerminal(true);
  }, [fetchedOrder?.status, fetchedOrder?.order_status]);

  const orderIdLabel = order?.formatted || order?.order_number || ('ORD-' + (orderId || '...'));
  const paymentFailed = paymobResult === 'failed' || order?.is_cancelled;
  const items = order?.items || [];

  // Per-order status flow comes from the API (status_flow[]). Each step
  // carries { key, label, completed, current } so the tracker exactly
  // mirrors whatever the restaurant configures.
  const flow = order?.status_flow?.length
    ? order.status_flow
    : [
        { key: 'placed',    label: t('success.orderReceived', 'Received'),  completed: true,  current: !order },
        { key: 'preparing', label: t('success.inKitchen',     'Preparing'), completed: false, current: false },
        { key: 'ready',     label: t('success.outForDelivery','Ready'),     completed: false, current: false },
        { key: 'done',      label: t('success.delivered',     'Completed'), completed: false, current: false },
      ];
  // Index of the last completed step — drives the progress-bar fill width.
  let completedIdx = -1;
  for (let i = flow.length - 1; i >= 0; i--) {
    if (flow[i].completed) { completedIdx = i; break; }
  }
  const displayStatus = order?.display_status
    || flow.find((s) => s.current)?.label
    || (table ? t('success.inKitchen') : t('success.orderReceived'));

  const subtotal = Number(order?.subtotal ?? 0);
  const tax = Number(order?.tax ?? 0);
  const deliveryFee = Number(order?.delivery_fee ?? 0);
  const total = Number(order?.total ?? subtotal + tax + deliveryFee);

  return (
    <section className="bg-gradient-to-br from-brand-50 via-white to-ink-50">
      <div className="mx-auto max-w-3xl px-4 py-14 md:px-8 md:py-20">
        <div className="card overflow-hidden">
          {paymentFailed ? (
            <div className="bg-red-50 px-6 py-10 text-center">
              <div className="mx-auto grid h-16 w-16 place-content-center rounded-full bg-red-500 text-white shadow-lg">
                <Icon d={Icons.close} className="h-8 w-8" />
              </div>
              <h1 className="mt-4 font-display text-3xl font-bold md:text-4xl">
                {t('success.paymentFailed', 'Payment failed')}
              </h1>
              <p className="mt-2 text-ink-700">
                {t('success.paymentFailedBody',
                  'Your payment was not completed and your order has been cancelled. No charge was made.')}
              </p>
              <div className="mt-6">
                <Link to="/" className="btn-primary !py-3">
                  {t('success.backToMenu')}
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-emerald-50 px-6 py-10 text-center">
                <div className="mx-auto grid h-16 w-16 place-content-center rounded-full bg-emerald-500 text-white shadow-lg">
                  <Icon d={Icons.check} className="h-8 w-8" />
                </div>
                <h1 className="mt-4 font-display text-3xl font-bold md:text-4xl">
                  {paymobResult === 'success'
                    ? t('success.paymentDone', 'Payment received')
                    : (table ? t('success.sentToKitchen') : t('success.thanks'))}
                </h1>
                <p className="mt-2 text-ink-700">
                  {t('success.order')}{' '}
                  <span className="font-semibold">{orderIdLabel}</span>
                  {table && (
                    <>
                      {' '}
                      {t('success.forTable')}{' '}
                      <span className="font-semibold">{table}</span>
                    </>
                  )}
                  . {t('success.keepPosted')}
                </p>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-ink-700">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                  {displayStatus}
                </div>
              </div>

              <div className="p-6 md:p-8">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-ink-500">
                  <span>{t('success.orderStatus')}</span>
                  <span className="inline-flex items-center gap-2 normal-case text-[10px] font-medium text-ink-500">
                    {loading && order && (
                      <>
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
                        {t('success.updating', 'Updating…')}
                      </>
                    )}
                    {reload && (
                      <button
                        type="button"
                        onClick={() => reload && reload()}
                        className="rounded-full border border-ink-200 px-2 py-0.5 font-medium text-ink-700 hover:border-brand-500 hover:text-brand-700"
                      >
                        {t('success.refresh', 'Refresh')}
                      </button>
                    )}
                  </span>
                </div>
                <div className="relative overflow-x-auto pb-2">
                  <div className="absolute start-0 end-0 top-5 h-1 rounded-full bg-ink-100" />
                  <div
                    className="absolute start-0 top-5 h-1 rounded-full bg-brand-500 transition-all"
                    style={{
                      width:
                        flow.length > 1 && completedIdx >= 0
                          ? `${(completedIdx / (flow.length - 1)) * 100}%`
                          : '0%',
                    }}
                  />
                  <div
                    className="relative grid gap-2"
                    style={{ gridTemplateColumns: `repeat(${flow.length}, minmax(72px, 1fr))` }}
                  >
                    {flow.map((s, idx) => {
                      const done = s.completed;
                      const isCurrent = s.current;
                      return (
                        <div key={s.key + '_' + idx} className="flex flex-col items-center">
                          <div
                            className={`grid h-10 w-10 place-content-center rounded-full border-2 transition ${
                              done
                                ? 'border-brand-500 bg-brand-500 text-white shadow'
                                : 'border-ink-200 bg-white text-ink-500'
                            } ${isCurrent ? 'ring-2 ring-brand-200 ring-offset-2 animate-pulse' : ''}`}
                            title={s.label}
                          >
                            <Icon d={Icons[STATUS_ICON[s.key]] || Icons.check} className="h-5 w-5" />
                          </div>
                          <div
                            className={`mt-2 text-center text-[11px] leading-tight ${
                              done || isCurrent ? 'text-ink-900 font-medium' : 'text-ink-500'
                            }`}
                          >
                            {s.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <Info
                    icon={Icons.clock}
                    title={t('success.estimatedTime')}
                    body={table ? '15 – 20 min' : '30 – 40 min'}
                  />
                  <Info
                    icon={table ? Icons.table : Icons.truck}
                    title={table ? t('success.where') : t('success.deliveryTo')}
                    body={
                      table
                        ? `${t('table.tableNum')} ${table}`
                        : order?.delivery_address || '—'
                    }
                  />
                </div>

                {/* Ordered items */}
                <div className="mt-8 rounded-2xl border border-ink-100 p-5">
                  <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-500">
                    {t('orders.items', 'Items')}
                  </div>
                  {loading && items.length === 0 ? (
                    <div className="text-sm text-ink-500">…</div>
                  ) : items.length === 0 ? (
                    <div className="text-sm text-ink-500">—</div>
                  ) : (
                    <ul className="space-y-2 text-sm">
                      {items.map((it) => (
                        <li key={it.id} className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-medium">
                              {it.name}
                              {it.qty > 1 && <span className="ms-1 text-ink-500">× {it.qty}</span>}
                            </div>
                            {it.variation_name && (
                              <div className="text-xs text-ink-500">{it.variation_name}</div>
                            )}
                            {it.modifiers?.length > 0 && (
                              <div className="text-xs text-ink-500">
                                + {it.modifiers.map((m) => m.name).filter(Boolean).join(', ')}
                              </div>
                            )}
                            {it.note && (
                              <div className="mt-0.5 text-xs italic text-ink-500">“{it.note}”</div>
                            )}
                          </div>
                          <div className="whitespace-nowrap font-medium">
                            E£{Number(it.amount ?? it.price * it.qty).toFixed(2)}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-6 rounded-2xl border border-ink-100 bg-ink-50 p-5">
                  <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-500">
                    {t('success.receipt')}
                  </div>
                  {loading && !order ? (
                    <div className="text-sm text-ink-500">…</div>
                  ) : (
                    <>
                      <ul className="space-y-1.5 text-sm">
                        <li className="flex justify-between">
                          <span>{t('common.subtotal')}</span>
                          <span>E£{subtotal.toFixed(2)}</span>
                        </li>
                        {deliveryFee > 0 && (
                          <li className="flex justify-between">
                            <span>{t('common.delivery')}</span>
                            <span>E£{deliveryFee.toFixed(2)}</span>
                          </li>
                        )}
                        <li className="flex justify-between">
                          <span>{t('common.tax')}</span>
                          <span>E£{tax.toFixed(2)}</span>
                        </li>
                      </ul>
                      <div className="my-3 h-px bg-ink-200" />
                      <div className="flex justify-between text-base font-semibold">
                        <span>{t('success.totalPaid')}</span>
                        <span className="text-brand-700">E£{total.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link to="/orders" className="btn-primary flex-1 !py-3">
                    {t('success.trackOrder')}
                  </Link>
                  <Link to="/" className="btn-outline flex-1 !py-3">
                    {t('success.backToMenu')}
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Info({ icon, title, body }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-ink-100 p-4">
      <div className="grid h-10 w-10 flex-shrink-0 place-content-center rounded-xl bg-brand-50 text-brand-700">
        <Icon d={icon} className="h-5 w-5" />
      </div>
      <div>
        <div className="text-xs uppercase tracking-widest text-ink-500">
          {title}
        </div>
        <div className="font-medium">{body}</div>
      </div>
    </div>
  );
}
