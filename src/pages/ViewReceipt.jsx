import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useOrder, useRestaurant } from '../api/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';

const TERMINAL_STATUSES = new Set(['delivered', 'completed', 'paid', 'cancelled']);

export default function ViewReceipt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, lang, isRtl } = useT();
  const { customer } = useAuth();
  const { data: restaurant } = useRestaurant();

  // Poll for live status changes pushed from the Zad dashboard, then stop
  // once the order lands in a terminal state.
  const [terminal, setTerminal] = useState(false);
  const { data: order, loading, error } = useOrder(id, {
    pollMs: terminal ? 0 : 15000,
  });

  useEffect(() => {
    const raw = String(order?.status ?? order?.order_status ?? '').toLowerCase();
    if (raw && TERMINAL_STATUSES.has(raw)) setTerminal(true);
  }, [order?.status, order?.order_status]);

  if (loading && !order) {
    return <div className="mx-auto max-w-3xl px-4 py-10 text-center text-ink-500">…</div>;
  }
  if (error && !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="card p-8 text-center text-red-700">{error.message}</div>
      </div>
    );
  }
  if (!order) return null;

  const items = order.items || [];
  const subtotal = Number(order.subtotal ?? 0);
  const tax = Number(order.tax ?? 0);
  const delivery = Number(order.delivery_fee ?? 0);
  const tip = 0;
  const total = Number(order.total ?? subtotal + tax + delivery);
  const isDelivery = (order.type || '').toLowerCase().includes('deliv');

  return (
    <>
      <PageHeader
        eyebrow={t('receipt.eyebrow')}
        title={`${t('receipt.title')} ${order.formatted || ('ORD-' + order.id)}`}
        subtitle={`${t('receipt.placedOn')} ${order.date || ''} · ${order.type || ''}`}
      >
        <button onClick={() => navigate(-1)} className="btn-outline !py-2 !text-sm">
          <Icon d={isRtl ? Icons.chevronRight : Icons.chevronLeft} className="h-4 w-4" />{' '}
          {t('common.back')}
        </button>
      </PageHeader>

      <section className="mx-auto max-w-3xl px-4 py-10 md:px-8">
        <div className="card overflow-hidden print:shadow-none print:border-0">
          <div className="border-b border-dashed border-ink-200 bg-gradient-to-b from-brand-50/60 to-white px-6 py-8 text-center md:px-10">
            <div className="mx-auto grid h-12 w-12 place-content-center rounded-full bg-brand-600 font-display text-lg font-bold text-white">
              {(restaurant?.name || 'R')[0]}
            </div>
            <div className="mt-3 font-display text-2xl font-bold">
              {restaurant?.name || '—'}
            </div>
            <div className="mt-1 text-xs text-ink-500">{restaurant?.address || ''}</div>
            <div className="text-xs text-ink-500">
              {restaurant?.phone} · {restaurant?.email}
            </div>
          </div>

          <div className="px-6 py-6 md:px-10">
            <div className="grid gap-4 sm:grid-cols-2">
              <Row label={t('receipt.orderId')} value={order.formatted || ('ORD-' + order.id)} />
              <Row label={t('receipt.date')} value={order.date || '—'} />
              <Row label={t('receipt.type')} value={order.type || '—'} />
              <Row
                label={t('receipt.status')}
                value={<span className="chip bg-amber-50 text-amber-700">{order.display_status || order.status || '—'}</span>}
              />
              <Row label={t('receipt.customer')} value={customer?.name || '—'} />
              <Row label={t('receipt.phone')} value={customer?.phone || '—'} />
            </div>

            <div className="my-6 h-px bg-ink-100" />

            <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-500">
              {t('receipt.items')}
            </div>
            <ul className="divide-y divide-ink-100 text-sm">
              {items.map((it, idx) => (
                <li key={idx} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <div className="font-medium">{it.name || '—'}</div>
                    <div className="text-xs text-ink-500">
                      E£{Number(it.price ?? 0).toFixed(2)} × {it.qty}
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
                      <div className="text-xs italic text-ink-500">“{it.note}”</div>
                    )}
                  </div>
                  <div className="whitespace-nowrap font-medium">
                    E£{Number(it.amount ?? it.price * it.qty).toFixed(2)}
                  </div>
                </li>
              ))}
            </ul>

            <div className="my-6 h-px bg-ink-100" />

            <div className="space-y-1.5 text-sm">
              <Line label={t('common.subtotal')} value={subtotal} />
              {delivery > 0 && <Line label={t('receipt.deliveryFee')} value={delivery} />}
              <Line label={t('common.tax')} value={tax} />
              {tip > 0 && <Line label={t('common.tip')} value={tip} />}
              <div className="mt-3 flex justify-between border-t border-ink-200 pt-3 text-base font-semibold">
                <span>{t('success.totalPaid')}</span>
                <span className="text-brand-700">E£{total.toFixed(2)}</span>
              </div>
            </div>

            <div className="my-6 h-px bg-ink-100" />

            <div className="grid gap-3 sm:grid-cols-2 text-sm">
              <div>
                <div className="text-xs uppercase tracking-widest text-ink-500">
                  {t('receipt.payment')}
                </div>
                <div className="mt-1 font-medium">
                  {order.amount_paid ? `Paid E£${Number(order.amount_paid).toFixed(2)}` : '—'}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-ink-500">
                  {isDelivery ? t('receipt.deliveredTo') : t('receipt.pickedUp')}
                </div>
                <div className="mt-1 font-medium">
                  {isDelivery
                    ? order.delivery_address || '—'
                    : restaurant?.address || '—'}
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-2xl bg-ink-50 p-4 text-center text-xs text-ink-500">
              {t('receipt.thanksDining')} {new Date().toLocaleString(lang)}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 print:hidden">
          <button onClick={() => window.print()} className="btn-primary">
            {t('receipt.print')}
          </button>
          <Link to={`/orders/${order.id}/reorder`} className="btn-ghost">
            {t('receipt.reorderThese')}
          </Link>
        </div>
      </section>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-ink-500">{label}</div>
      <div className="mt-0.5 text-sm font-medium">{value}</div>
    </div>
  );
}

function Line({ label, value }) {
  return (
    <div className="flex justify-between text-ink-700">
      <span>{label}</span>
      <span>E£{Number(value).toFixed(2)}</span>
    </div>
  );
}
