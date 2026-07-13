import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useOrders } from '../api/hooks.js';

// Server already maps to display_status — these only colour the chip.
const STATUS_COLORS = {
  paid:                 'bg-emerald-50 text-emerald-700',
  completed:            'bg-emerald-50 text-emerald-700',
  delivered:            'bg-emerald-50 text-emerald-700',
  kot:                  'bg-amber-50 text-amber-700',
  preparing:            'bg-amber-50 text-amber-700',
  ready:                'bg-blue-50 text-blue-700',
  billed:               'bg-blue-50 text-blue-700',
  out_for_delivery:     'bg-blue-50 text-blue-700',
  draft:                'bg-ink-100 text-ink-700',
  placed:               'bg-ink-100 text-ink-700',
  confirmed:            'bg-ink-100 text-ink-700',
  cancelled:            'bg-red-50 text-red-700',
  pending_verification: 'bg-amber-50 text-amber-700',
};

export default function MyOrders() {
  const { t } = useT();
  const navigate = useNavigate();
  const { isAuthenticated, bootstrapping } = useAuth();
  // Poll every 20s so status chips reflect changes made on the Zad dashboard
  // without the diner needing to refresh.
  const { data: orders, loading, error } = useOrders({
    skip: !isAuthenticated,
    pollMs: 20000,
  });

  useEffect(() => {
    if (!bootstrapping && !isAuthenticated) navigate('/login');
  }, [bootstrapping, isAuthenticated, navigate]);

  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState('all');

  const items = useMemo(
    () =>
      (orders || []).map((o) => ({
        id: o.id,
        label: o.formatted || `ORD-${o.id}`,
        date: o.date || '',
        rawStatus: o.status || o.order_status || '',
        displayStatus: o.display_status || o.status || '—',
        type: o.type || '—',
        total: Number(o.total ?? 0),
        items: (o.items || []).map((it) => ({
          name: it.name || '—',
          qty: Number(it.qty || 0),
          price: Number(it.price || 0),
          modifiers: it.modifiers || [],
        })),
      })),
    [orders]
  );

  const filtered =
    filter === 'all'
      ? items
      : items.filter((o) =>
          filter === 'completed'
            ? ['paid', 'completed', 'delivered'].includes(o.rawStatus)
            : o.rawStatus === 'cancelled'
        );

  return (
    <>
      <PageHeader
        eyebrow={t('orders.eyebrow')}
        title={t('orders.title')}
        subtitle={t('orders.subtitle')}
      />
      <section className="mx-auto max-w-5xl px-4 py-10 md:px-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { id: 'all',       label: t('orders.all') },
            { id: 'completed', label: t('orders.delivered') },
            { id: 'cancelled', label: t('orders.cancelled') },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${
                filter === f.id
                  ? 'border-ink-900 bg-ink-900 text-white'
                  : 'border-ink-200 bg-white text-ink-700 hover:border-ink-500'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error.message}
          </div>
        )}

        {loading && items.length === 0 ? (
          <div className="card p-10 text-center text-ink-500">…</div>
        ) : filtered.length === 0 ? (
          <Empty t={t} />
        ) : (
          <ul className="space-y-4">
            {filtered.map((o) => {
              const open = expanded === o.id;
              const chip = STATUS_COLORS[o.rawStatus] || 'bg-ink-100 text-ink-700';
              const isDelivery = (o.type || '').toLowerCase().includes('deliv');
              return (
                <li key={o.id} className="card overflow-hidden">
                  <button
                    onClick={() => setExpanded(open ? null : o.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-start hover:bg-ink-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="grid h-12 w-12 place-content-center rounded-xl bg-brand-50 text-brand-700">
                        <Icon d={isDelivery ? Icons.truck : Icons.store} className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="font-semibold">{o.label}</div>
                        <div className="text-sm text-ink-500">
                          {o.date} · {o.type}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`chip ${chip}`}>{o.displayStatus}</span>
                      <div className="text-end">
                        <div className="text-xs text-ink-500">{t('common.total')}</div>
                        <div className="font-semibold text-brand-700">
                          E£{o.total.toFixed(2)}
                        </div>
                      </div>
                      <Icon
                        d={Icons.chevronDown}
                        className={`h-5 w-5 text-ink-500 transition ${open ? 'rotate-180' : ''}`}
                      />
                    </div>
                  </button>
                  {open && (
                    <div className="border-t border-ink-100 bg-ink-50 px-5 py-5">
                      <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-500">
                        {t('orders.items')}
                      </div>
                      <ul className="space-y-2 text-sm">
                        {o.items.map((it, idx) => (
                          <li key={idx} className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <span className="font-medium">{it.name}</span>
                              {it.qty > 1 && <span className="ms-1 text-ink-500">× {it.qty}</span>}
                              {it.modifiers?.length > 0 && (
                                <div className="text-xs text-ink-500">
                                  + {it.modifiers.map((m) => m.name).filter(Boolean).join(', ')}
                                </div>
                              )}
                            </div>
                            <span>E£{(it.price * it.qty).toFixed(2)}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <Link to={`/orders/${o.id}/reorder`} className="btn-primary !py-2">
                          {t('orders.reorder')}
                        </Link>
                        <Link to={`/orders/${o.id}/receipt`} className="btn-outline !py-2">
                          {t('orders.viewReceipt')}
                        </Link>
                        {o.rawStatus !== 'cancelled' && (
                          <Link to={`/orders/${o.id}/help`} className="btn-outline !py-2">
                            {t('orders.getHelp')}
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}

function Empty({ t }) {
  return (
    <div className="card flex flex-col items-center justify-center p-12 text-center">
      <div className="grid h-16 w-16 place-content-center rounded-full bg-ink-100 text-ink-500">
        <Icon d={Icons.bag} className="h-7 w-7" />
      </div>
      <div className="mt-4 font-display text-xl font-semibold">
        {t('orders.noneTitle')}
      </div>
      <p className="mt-1 max-w-md text-sm text-ink-500">{t('orders.noneSub')}</p>
    </div>
  );
}
