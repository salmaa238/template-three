import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MenuItemCard, { ItemModal } from '../components/MenuItemCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api, useCategories, useMenu, useTables } from '../api/hooks.js';
import { clearCustomerToken, getCustomerToken } from '../api/client.js';

export default function TableOrdering() {
  const { t } = useT();
  const navigate = useNavigate();
  const { isAuthenticated, setCustomer } = useAuth();
  const [params] = useSearchParams();

  const { data: tables, loading: tablesLoading, error: tablesError } = useTables();
  const { data: categoriesData } = useCategories();
  const { data: menuData, loading: menuLoading } = useMenu();

  const { items, subtotal, itemCount, setDrawerOpen, setOrderType, setTable, clear } = useCart();

  // ?table=<hash or id> selects a table by either hash (QR) or numeric id.
  const presetTable = params.get('table');
  const [selectedTable, setSelectedTable] = useState(null);

  useEffect(() => {
    if (!presetTable || !tables) return;
    const match = tables.find(
      (t) =>
        String(t.hash) === String(presetTable) ||
        String(t.id) === String(presetTable)
    );
    if (match) setSelectedTable(match);
  }, [presetTable, tables]);

  // Force dine-in mode when on this page.
  useEffect(() => {
    setOrderType('dinein');
  }, [setOrderType]);

  // Mirror the locally-selected table into the cart so the dine-in checkout
  // guard (and the order payload) can see it from anywhere — the drawer, etc.
  useEffect(() => {
    setTable(selectedTable);
  }, [selectedTable, setTable]);

  const [activeCat, setActiveCat] = useState('all');
  const [openItem, setOpenItem] = useState(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(null);
  // Streamlined guest-identity popup shown before a dine-in order is sent.
  const [showGuest, setShowGuest] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestPhoneCode, setGuestPhoneCode] = useState('+20');

  const menuItems = useMemo(
    () =>
      (menuData || []).map((m) => ({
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
    [menuData, t]
  );

  const decoratedCategories = categoriesData || [];

  const visible = useMemo(
    () =>
      activeCat === 'all'
        ? menuItems
        : menuItems.filter((m) => String(m.categoryId) === String(activeCat)),
    [activeCat, menuItems]
  );

  // "Send to kitchen" entry point: collect the diner's identity first (unless
  // already signed in), then submit. Both the bottom-bar button and the cart
  // "Review" affordance funnel through here — one execution chain.
  const handleSend = () => {
    if (!selectedTable) return;
    if (items.length === 0) {
      setSendError(t('cart.empty'));
      return;
    }
    setSendError(null);
    if (isAuthenticated) {
      submitOrder();
    } else {
      setShowGuest(true);
    }
  };

  const confirmGuest = () => {
    if (guestName.trim() === '' || guestPhone.trim() === '') {
      setSendError(t('cart.guestRequired', 'Please enter your name and phone number.'));
      return;
    }
    submitOrder({ name: guestName, phone: guestPhone, code: guestPhoneCode });
  };

  const submitOrder = async (guest = null) => {
    if (!selectedTable || items.length === 0) return;

    setSendError(null);
    setSending(true);
    try {
      const payload = {
        order_type: 'dinein',
        table_id: selectedTable.id,
        items: items.map((it) => {
          const line = { menu_item_id: it.id, qty: it.qty };
          if (it.note) line.note = it.note;
          if (it.variationId) line.menu_item_variation_id = it.variationId;
          if (it.modifierOptionIds?.length) {
            line.modifier_option_ids = it.modifierOptionIds;
          }
          return line;
        }),
      };
      // Bind the diner's identity (matches the standard checkout requirements).
      if (guest) {
        if (guest.name?.trim()) payload.customer_name = guest.name.trim();
        if (guest.phone?.trim()) payload.customer_phone = guest.phone.trim();
        if (guest.code?.trim()) payload.customer_phone_code = guest.code.trim();
      }
      const res = await api.createOrder(payload);
      const orderId = res?.data?.id;
      // Cache so /order-success can render items for guest dine-in checkouts
      // (GET /orders/{id} requires auth). The store endpoint doesn't load
      // modifierOptions/menuItemVariation, so we merge extras and variation
      // from the cart (items are in the same order we sent them).
      if (orderId && res?.data) {
        const enriched = {
          ...res.data,
          items: (res.data.items || []).map((apiItem, idx) => {
            const cartItem = items[idx];
            return {
              ...apiItem,
              modifiers: apiItem.modifiers?.length
                ? apiItem.modifiers
                : (cartItem?.modifiers || []),
              variation_name: apiItem.variation_name || cartItem?.variation || null,
              note: apiItem.note || cartItem?.note || null,
            };
          }),
        };
        try { sessionStorage.setItem(`order:${orderId}`, JSON.stringify(enriched)); } catch (_) {}
      }
      setShowGuest(false);
      clear();
      navigate(
        `/order-success?table=${encodeURIComponent(selectedTable.name || selectedTable.id)}&order_id=${orderId ?? ''}`
      );
    } catch (e) {
      if (e.status === 401) {
        clearCustomerToken();
        setCustomer && setCustomer(null);
        navigate('/login');
        return;
      }
      setSendError(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow={t('table.eyebrow')}
        title={t('table.title')}
        subtitle={t('table.subtitle')}
      />

      <section className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        {!selectedTable ? (
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">
                {t('table.chooseTable')}
              </h2>
              <div className="flex items-center gap-3 text-xs text-ink-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  {t('table.available')}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-ink-300" />
                  {t('table.occupied')}
                </span>
              </div>
            </div>

            {tablesError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {tablesError.message}
              </div>
            )}

            {tablesLoading && !tables ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="h-24 animate-pulse rounded-2xl bg-ink-100" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9">
                {(tables || []).map((tb) => {
                  const occupied = !['available', null, undefined, '']
                    .includes(tb.status)
                    && String(tb.status).toLowerCase() !== 'available';
                  return (
                    <button
                      key={tb.id}
                      disabled={occupied}
                      onClick={() => setSelectedTable(tb)}
                      className={`flex flex-col items-center rounded-2xl border px-3 py-4 text-center transition ${
                        occupied
                          ? 'cursor-not-allowed border-ink-100 bg-ink-50 text-ink-300'
                          : 'border-ink-200 hover:border-brand-500 hover:bg-brand-50'
                      }`}
                    >
                      <Icon d={Icons.table} className="h-6 w-6" />
                      <div className="mt-2 font-display text-lg font-bold">
                        {tb.name || `#${tb.id}`}
                      </div>
                      <div className="text-xs text-ink-500">
                        {tb.seats} {t('table.seats')}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="card mb-6 flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-content-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon d={Icons.table} className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-ink-500">
                    {t('table.orderingFor')}
                  </div>
                  <div className="font-display text-lg font-bold">
                    {t('table.tableNum')} {selectedTable.name || selectedTable.id}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedTable(null)}
                className="btn-outline !py-2"
              >
                {t('table.changeTable')}
              </button>
            </div>

            <div className="mb-4 flex gap-2 overflow-x-auto">
              <button
                onClick={() => setActiveCat('all')}
                className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium ${
                  activeCat === 'all'
                    ? 'border-ink-900 bg-ink-900 text-white'
                    : 'border-ink-200 bg-white text-ink-700'
                }`}
              >
                {t('home.allItems')}
              </button>
              {decoratedCategories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCat(c.id)}
                  className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium ${
                    String(activeCat) === String(c.id)
                      ? 'border-ink-900 bg-ink-900 text-white'
                      : 'border-ink-200 bg-white text-ink-700'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {menuLoading && menuItems.length === 0 ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="card animate-pulse">
                    <div className="aspect-[4/3] bg-ink-100" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 w-1/2 bg-ink-100 rounded" />
                      <div className="h-3 w-3/4 bg-ink-100 rounded" />
                    </div>
                  </div>
                ))
              ) : (
                visible.map((m) => (
                  <MenuItemCard key={m.id} item={m} onOpen={setOpenItem} />
                ))
              )}
            </div>

            {sendError && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {sendError}
              </div>
            )}

            {itemCount > 0 && (
              <div className="sticky bottom-4 z-30 mt-8 flex items-center justify-between gap-4 rounded-2xl bg-ink-900 p-4 text-white shadow-xl">
                <div>
                  <div className="text-xs uppercase tracking-widest text-white/60">
                    {itemCount} {t('common.items')} · {t('table.tableNum')}{' '}
                    {selectedTable.name || selectedTable.id}
                  </div>
                  <div className="text-xl font-bold">E£{subtotal.toFixed(2)}</div>
                </div>
                <div className="flex gap-2">
                  {/* "Review" removed — it routed through the generic retail
                      checkout; dine-in now has a single send chain that binds
                      the table session and captures identity. */}
                  <button
                    onClick={handleSend}
                    disabled={sending}
                    className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold hover:bg-brand-700 disabled:opacity-60"
                  >
                    {sending ? '…' : t('table.sendToKitchen')}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {openItem && <ItemModal item={openItem} onClose={() => setOpenItem(null)} />}

      {/* Streamlined guest-identity popup — collects name + contact before the
          dine-in payload is transmitted (matches standard checkout identity). */}
      {showGuest && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center md:items-center">
          <div className="absolute inset-0 bg-ink-900/60" onClick={() => setShowGuest(false)} />
          <div className="relative w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl md:rounded-3xl">
            <h3 className="font-display text-lg font-semibold text-ink-900">
              {t('cart.guestInfo')}
            </h3>
            <p className="mt-1 text-sm text-ink-500">
              {t('table.guestPrompt', 'Tell us who to serve — your name and phone number.')}
            </p>
            <div className="mt-4 space-y-3">
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={t('register.firstName')}
                className="input w-full"
              />
              <div className="flex gap-2">
                <select
                  value={guestPhoneCode}
                  onChange={(e) => setGuestPhoneCode(e.target.value)}
                  className="input !w-24 !px-2"
                >
                  <option>+20</option>
                  <option>+1</option>
                  <option>+44</option>
                  <option>+61</option>
                  <option>+966</option>
                  <option>+971</option>
                </select>
                <input
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder={t('register.phone', 'Phone number')}
                  inputMode="tel"
                  className="input flex-1"
                />
              </div>
              {sendError && <div className="text-sm text-rose-600">{sendError}</div>}
            </div>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setShowGuest(false)}
                className="btn-outline flex-1"
              >
                {t('common.cancel', 'Cancel')}
              </button>
              <button
                onClick={confirmGuest}
                disabled={sending}
                className="btn-primary flex-1 disabled:opacity-60"
              >
                {sending ? '…' : t('table.sendToKitchen')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
