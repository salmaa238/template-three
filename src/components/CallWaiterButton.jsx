import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon, Icons } from './Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { api, useStorefrontMode, useTables } from '../api/hooks.js';

function isMobileDevice() {
  if (typeof window === 'undefined') return false;
  const ua = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  const narrow = window.matchMedia('(max-width: 767px)').matches;
  return ua || narrow;
}

/**
 * Floating "Call Waiter" widget. Rendered (and routed) entirely from the
 * back-office config exposed by /restaurant:
 *  - enabled                → master switch
 *  - on_desktop / on_mobile → device-level filtering (verifies the agent)
 *  - only_when_open_via_qr  → only when a ?table= token is in the URL
 * It also needs a known table (cart-bound or resolved from the QR param) so the
 * ping reaches the right terminal.
 */
export default function CallWaiterButton() {
  const { t } = useT();
  const { waiter } = useStorefrontMode();
  const { table } = useCart();
  const { data: tables } = useTables();
  const [params] = useSearchParams();
  const [mobile, setMobile] = useState(isMobileDevice());
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const onResize = () => setMobile(isMobileDevice());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!waiter?.enabled) return null;

  // Device-level filtering: respect the on_mobile / on_desktop hardware rules.
  if (mobile ? !waiter.onMobile : !waiter.onDesktop) return null;

  // QR rule: hidden unless a valid table token is present in the URL.
  const urlTable = params.get('table');
  if (waiter.onlyWhenQr && !urlTable) return null;

  // Resolve the table to notify — the cart's bound table, else the ?table=
  // param matched against the table list (by hash or id).
  const fromUrl = urlTable && Array.isArray(tables)
    ? tables.find((tb) => String(tb.hash) === String(urlTable) || String(tb.id) === String(urlTable))
    : null;
  const tableId = table?.id || fromUrl?.id || null;

  // Without a known table we can't route the request — stay hidden.
  if (!tableId) return null;

  const call = async () => {
    if (sending) return;
    setSending(true);
    try {
      await api.callWaiter({ table_id: tableId });
      setDone(true);
      setTimeout(() => setDone(false), 4000);
    } catch (_) {
      // best-effort; the button can simply be tapped again
    } finally {
      setSending(false);
    }
  };

  return (
    <button
      onClick={call}
      disabled={sending}
      className="fixed bottom-24 end-4 z-40 flex items-center gap-2 rounded-full bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-xl hover:bg-brand-700 disabled:opacity-70 md:bottom-6"
      aria-label={t('waiter.call', 'Call waiter')}
    >
      <Icon d={Icons.bell} className="h-5 w-5" />
      {done ? t('waiter.called', 'Waiter notified') : t('waiter.call', 'Call waiter')}
    </button>
  );
}
