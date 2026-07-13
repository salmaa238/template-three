import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { Icon, Icons } from './Icons.jsx';
import { api, useAddresses, useLoyaltyMe, useLoyaltySettings, usePaymentMethods, useTables, useStorefrontMode } from '../api/hooks.js';
import { Link } from 'react-router-dom';
import { clearCustomerToken, getCustomerToken } from '../api/client.js';
import CheckoutAuthModal from './CheckoutAuthModal.jsx';

function SavedAddressOption({ address, selected, onSelect }) {
  const label = address.label || 'Address';
  const text  = address.address || address.line1 || '';
  return (
    <div
      onClick={onSelect}
      className={`flex w-full cursor-pointer items-start gap-2 rounded-xl border p-2.5 text-start transition ${
        selected ? 'border-brand-600 bg-brand-50' : 'border-ink-200 hover:border-ink-500'
      }`}
    >
      <div className={`grid h-8 w-8 flex-shrink-0 place-content-center rounded-lg ${
        selected ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-700'
      }`}>
        <Icon d={Icons.pin} className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-ink-900">{label}</div>
        {text && (
          <div className="mt-0.5 truncate text-[11px] text-ink-500">{text}</div>
        )}
      </div>
      {selected && (
        <Icon d={Icons.check} className="h-4 w-4 flex-shrink-0 text-brand-700" />
      )}
    </div>
  );
}

function PaymentMethodOption({ method, selected, onSelect }) {
  const iconFor = (type) => {
    switch (type) {
      case 'cash':     return Icons.bag;
      case 'instapay': return Icons.phone;
      case 'wallet':   return Icons.phone;
      case 'qr':       return Icons.qr;
      case 'offline':  return Icons.bell;
      default:         return Icons.lock; // gateways
    }
  };

  return (
    <div
      onClick={onSelect}
      className={`flex w-full cursor-pointer items-start gap-2 rounded-xl border p-2.5 text-start transition ${
        selected
          ? 'border-brand-600 bg-brand-50'
          : 'border-ink-200 hover:border-ink-500'
      }`}
    >
      <div className={`grid h-8 w-8 flex-shrink-0 place-content-center rounded-lg ${
        selected ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-700'
      }`}>
        <Icon d={iconFor(method.type)} className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-ink-900">{method.label}</div>
        {method.link && (
          <a
            href={method.link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-[11px] font-medium text-brand-700 underline decoration-brand-200 hover:decoration-brand-500"
          >
            <Icon d={Icons.chevronRight} className="h-3 w-3" />
            <span className="truncate">{method.link}</span>
          </a>
        )}
        {method.number && (
          <div className="mt-0.5 text-[11px] text-ink-500 font-mono">{method.number}</div>
        )}
        {method.instructions && (
          <div className="mt-0.5 text-[11px] text-ink-500">{method.instructions}</div>
        )}
      </div>
      {selected && (
        <Icon d={Icons.check} className="h-4 w-4 flex-shrink-0 text-brand-700" />
      )}
    </div>
  );
}

export default function CartDrawer() {
  const {
    drawerOpen,
    setDrawerOpen,
    items,
    subtotal,
    updateQty,
    removeItem,
    clear,
    orderType,
    setOrderType,
    table,
    setTable,
  } = useCart();
  const { t, isRtl } = useT();
  const { isAuthenticated, bootstrapping, setCustomer } = useAuth();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  // Dine-in checkout guard: tables for the "select your table" overlay.
  const { data: tables } = useTables();
  const [showTableModal, setShowTableModal] = useState(false);
  // Inline auth wall: shown when customer_require_login is ON and the shopper
  // is anonymous. Keeps the cart open so checkout can resume on success.
  const [showAuthModal, setShowAuthModal] = useState(false);
  // When auth completes inside the modal, this flag triggers a checkout
  // re-run via useEffect (avoids stale-closure issues with hasToken).
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState(false);
  // Dashboard-driven checkout rules.
  const { requireLogin, tableRequired } = useStorefrontMode();

  // Guest checkout fields — shown when the user isn't signed in. Dine-in can
  // proceed truly anonymously; pickup/delivery require at least a phone.
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestPhoneCode, setGuestPhoneCode] = useState('+20');
  const [guestAddress, setGuestAddress] = useState('');

  // Saved addresses (logged-in users picking a delivery destination).
  const tokenAvailable = !!getCustomerToken();
  const { data: savedAddresses } = useAddresses({
    skip: !isAuthenticated && !tokenAvailable,
  });
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [memberAddress, setMemberAddress] = useState(''); // free-text fallback when no saved address

  // When the list (re)loads, pre-select the first saved address — also reset
  // selection if the user just deleted the address they had picked.
  useEffect(() => {
    if (!savedAddresses || savedAddresses.length === 0) {
      setSelectedAddressId(null);
      return;
    }
    setSelectedAddressId((prev) => {
      if (prev && savedAddresses.some((a) => a.id === prev)) return prev;
      return savedAddresses[0].id;
    });
  }, [savedAddresses]);

  // Available payment methods (from /payment-methods, scoped to order type).
  const { data: paymentMethods } = usePaymentMethods(orderType);
  const [selectedMethod, setSelectedMethod] = useState(null);

  // Loyalty config + (when signed in) customer balance / discount preview.
  const { data: loyaltySettings } = useLoyaltySettings();
  const loyaltyEnabled = !!loyaltySettings?.enabled;
  const hasToken2 = !!getCustomerToken();
  const { data: loyaltyMe, reload: reloadLoyaltyMe } = useLoyaltyMe({
    subtotal: subtotal,
    skip: !loyaltyEnabled || (!isAuthenticated && !hasToken2),
  });
  const [redeemPoints, setRedeemPoints] = useState(false);
  const [discountPreview, setDiscountPreview] = useState(null);

  // Promo code (Ticket 47, AC38-41). `promo` holds the API-confirmed
  // { code, discount, type }; the cart shows it as a saving and passes the
  // code to checkout where the server re-validates authoritatively.
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!redeemPoints || !loyaltyEnabled || subtotal <= 0 || (!isAuthenticated && !hasToken2)) {
      setDiscountPreview(null);
      return () => { cancelled = true; };
    }
    api.loyaltyPreview({ subtotal })
      .then((res) => { if (!cancelled) setDiscountPreview(res?.data || null); })
      .catch(() => { if (!cancelled) setDiscountPreview(null); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [redeemPoints, subtotal, loyaltyEnabled, isAuthenticated]);

  // Auto-pick the first method when the list (re)loads, and reset if the
  // current selection isn't in the new list (e.g. user switched order type).
  useEffect(() => {
    if (!paymentMethods || paymentMethods.length === 0) {
      setSelectedMethod(null);
      return;
    }
    setSelectedMethod((prev) => {
      if (prev && paymentMethods.some((m) => m.key === prev.key)) return prev;
      return paymentMethods[0];
    });
  }, [paymentMethods]);

  // After the inline auth modal succeeds, re-run checkout once the component
  // has re-rendered with the fresh token in localStorage.
  const hasToken = !!getCustomerToken();
  useEffect(() => {
    if (pendingCheckoutAfterAuth && (isAuthenticated || hasToken)) {
      setPendingCheckoutAfterAuth(false);
      checkout();
    }
    // checkout is stable per-render; only run when auth state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingCheckoutAfterAuth, isAuthenticated, hasToken]);
  // When the dashboard requires login, there is NO guest path — the checkout
  // forces authentication instead of showing the guest detail form.
  const showGuestForm = !isAuthenticated && !hasToken && !bootstrapping && !requireLogin;
  const guestContactRequired =
    showGuestForm && (orderType === 'pickup' || orderType === 'delivery');
  const guestAddressRequired = showGuestForm && orderType === 'delivery';
  const guestComplete =
    !showGuestForm
    || orderType === 'dinein'
    || (
      guestPhone.trim() !== ''
      && (orderType !== 'delivery' || guestAddress.trim() !== '')
    );

  // For logged-in users, delivery needs either a selected saved address or
  // typed free-text. Dine-in / pickup don't.
  const memberAddressPicker = (isAuthenticated || hasToken) && orderType === 'delivery';
  const selectedAddress = (savedAddresses || []).find((a) => a.id === selectedAddressId) || null;
  const memberAddressComplete =
    !memberAddressPicker
    || !!selectedAddress
    || memberAddress.trim() !== '';

  const orderTypes = [
    { id: 'dinein', label: t('cart.dinein'), icon: Icons.table },
    { id: 'pickup', label: t('cart.pickup'), icon: Icons.store },
    { id: 'delivery', label: t('cart.delivery'), icon: Icons.truck },
  ];

  if (!drawerOpen) return null;

  const deliveryFee = orderType === 'delivery' && subtotal > 0 ? 3.99 : 0;
  const tax = subtotal * 0.0875;
  const loyaltyDiscount = redeemPoints ? Number(discountPreview?.max_discount || 0) : 0;
  const pointsToRedeem  = redeemPoints ? Number(discountPreview?.points_required || 0) : 0;
  const promoDiscount = promo ? Math.min(Number(promo.discount || 0), subtotal) : 0;
  const total = Math.max(0, subtotal + deliveryFee + tax - loyaltyDiscount - promoDiscount);

  const applyPromo = async () => {
    const code = promoInput.trim();
    if (!code) return;
    setPromoLoading(true);
    setPromoError('');
    try {
      const res = await api.validatePromo({ code, subtotal, order_type: orderType, delivery_fee: deliveryFee });
      setPromo(res?.data || null);
      setPromoError('');
    } catch (e) {
      setPromo(null);
      setPromoError(e?.data?.message || e?.message || t('promo.invalid', 'Invalid promo code'));
    } finally {
      setPromoLoading(false);
    }
  };

  const removePromo = () => {
    setPromo(null);
    setPromoInput('');
    setPromoError('');
  };

  const checkout = async () => {
    setError(null);

    if (items.length === 0) return;

    // Authentication wall: when the dashboard requires login, an anonymous
    // guest cannot confirm an order — show the inline OTP modal so they can
    // authenticate without losing their cart contents.
    if (requireLogin && !isAuthenticated && !hasToken) {
      setShowAuthModal(true);
      return;
    }

    // When the dashboard "Table Required for Dine-In" toggle is ON, a dine-in
    // checkout must always carry a table. The primary flow goes through /table
    // (which forces selection); this guard is the safety net for edge cases
    // (e.g. order type changed manually via the cart picker).
    if (tableRequired && orderType === 'dinein' && !table?.id) {
      setError(t('cart.tableRequired', 'Please select your table number to complete your order.'));
      setShowTableModal(true);
      return;
    }

    // Guest contact validation (front-end mirror of the server-side rule).
    if (guestContactRequired && guestPhone.trim() === '') {
      setError(t('cart.phoneRequired', 'Please enter a phone number.'));
      return;
    }
    if (guestAddressRequired && guestAddress.trim() === '') {
      setError(t('cart.addressRequired', 'Please enter a delivery address.'));
      return;
    }
    if (memberAddressPicker && !memberAddressComplete) {
      setError(t('cart.addressRequired', 'Please enter a delivery address.'));
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        order_type: orderType,
        note: undefined,
        items: items.map((it) => {
          const line = {
            menu_item_id: it.id,
            qty: it.qty,
          };
          if (it.note) line.note = it.note;
          if (it.variationId) line.menu_item_variation_id = it.variationId;
          if (it.modifierOptionIds?.length) {
            line.modifier_option_ids = it.modifierOptionIds;
          }
          return line;
        }),
      };

      // Dine-in: bind the confirmed table so the kitchen knows where to serve.
      if (orderType === 'dinein' && table?.id) {
        payload.table_id = table.id;
      }

      // Attach guest contact info if not signed in.
      if (showGuestForm) {
        if (guestName.trim())       payload.customer_name       = guestName.trim();
        if (guestPhone.trim())      payload.customer_phone      = guestPhone.trim();
        if (guestPhoneCode.trim())  payload.customer_phone_code = guestPhoneCode.trim();
        if (guestAddress.trim())    payload.delivery_address    = guestAddress.trim();
      }

      // Logged-in delivery: pass the selected saved-address text (or the
      // free-text fallback) so the POS shows where to deliver.
      if (memberAddressPicker) {
        const text = selectedAddress?.address || selectedAddress?.line1 || memberAddress.trim();
        if (text) payload.delivery_address = text;
        if (selectedAddress?.id) payload.address_id = selectedAddress.id;
      }

      // Attach the chosen payment method so the POS knows how to invoice.
      if (selectedMethod) {
        payload.payment_method       = selectedMethod.key;
        payload.payment_method_label = selectedMethod.label;
      }

      // Attach loyalty redemption (points to spend) when chosen.
      if (redeemPoints && pointsToRedeem > 0) {
        payload.loyalty_points = pointsToRedeem;
      }

      // Attach the applied promo code; the server re-validates it authoritatively.
      if (promo?.code) {
        payload.promo_code = promo.code;
      }

      const res = await api.createOrder(payload);
      const orderId = res?.data?.id;

      // Cache the freshly-created order so /order-success can show its items
      // even when the diner is a guest (GET /orders/{id} requires auth). The
      // store endpoint doesn't eager-load modifierOptions/menuItemVariation,
      // so its items[*].modifiers and variation_name come back empty — fill
      // them in from the cart (same order as we sent them).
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

      // PayMob flow: ask the API for the iframe URL and redirect the
      // browser to it. Order is in pending-payment until PayMob calls back.
      if (selectedMethod?.key === 'paymob' && orderId) {
        const returnUrl =
          window.location.origin + '/order-success?order_id=' + encodeURIComponent(orderId);
        try {
          const pay = await api.payOrderPaymob(orderId, { return_url: returnUrl });
          const url = pay?.data?.payment_url;
          if (url) {
            setDrawerOpen(false);
            clear();
            window.location.href = url;
            return;
          }
          setError(t('cart.paymobNoUrl', 'Could not start PayMob checkout. Try another method.'));
          return;
        } catch (err) {
          setError(err.message);
          return;
        }
      }

      setDrawerOpen(false);
      clear();
      navigate(`/order-success?order_id=${orderId ?? ''}`);
    } catch (e) {
      if (e.status === 401) {
        // Stale or invalid token — clear it and route to login.
        clearCustomerToken();
        setCustomer && setCustomer(null);
        setDrawerOpen(false);
        navigate('/login');
        return;
      }
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-ink-900/60"
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className={`absolute top-0 flex h-full w-full max-w-md flex-col bg-white shadow-xl ${
          isRtl ? 'left-0' : 'right-0'
        }`}
      >
        {/* Sticky header */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-ink-100 px-5 py-4">
          <div className="font-display text-xl font-bold">{t('cart.title')}</div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="btn-ghost !p-2"
            aria-label={t('common.close')}
          >
            <Icon d={Icons.close} />
          </button>
        </div>

        {/* SCROLLABLE region — items + every checkout panel below. The
            outer flex-1 lets the area grow to fill the drawer; the inner
            overflow-y-auto provides the scrollbar. The Checkout button is
            pinned in a separate sticky footer below so it stays reachable
            on small screens regardless of how many panels are open. */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="border-b border-ink-100 px-5 py-4">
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

          <div className="px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="grid h-16 w-16 place-content-center rounded-full bg-ink-100 text-ink-500">
                <Icon d={Icons.bag} className="h-7 w-7" />
              </div>
              <div className="mt-4 font-display text-lg font-semibold">
                {t('cart.empty')}
              </div>
              <p className="mt-1 max-w-xs text-sm text-ink-500">
                {t('cart.emptySub')}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((it) => (
                <li
                  key={it.key}
                  className="flex gap-3 rounded-2xl border border-ink-100 p-3"
                >
                  <img
                    src={it.image}
                    alt={it.name}
                    className="h-16 w-16 flex-shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate font-medium">{it.name}</div>
                        {it.variation && (
                          <div className="text-xs text-ink-500">
                            {it.variation}
                          </div>
                        )}
                        {it.modifiers?.length > 0 && (
                          <div className="text-xs text-ink-500">
                            + {it.modifiers.map((m) => m.name).filter(Boolean).join(', ')}
                          </div>
                        )}
                        {it.note && (
                          <div className="mt-1 text-xs italic text-ink-500">
                            “{it.note}”
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => removeItem(it.key)}
                        className="text-ink-500 hover:text-brand-600"
                        aria-label={t('common.remove')}
                      >
                        <Icon d={Icons.trash} className="h-4 w-4" />
                      </button>
                    </div>
                    {it.offerName && (
                      <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700">
                        <Icon d={Icons.star} className="h-3 w-3" />
                        {it.offerName}
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-full border border-ink-200 p-0.5">
                        <button
                          onClick={() => updateQty(it.key, -1)}
                          className="grid h-7 w-7 place-content-center rounded-full hover:bg-ink-100"
                        >
                          <Icon d={Icons.minus} className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-medium">
                          {it.qty}
                        </span>
                        <button
                          onClick={() => updateQty(it.key, 1)}
                          className="grid h-7 w-7 place-content-center rounded-full hover:bg-ink-100"
                        >
                          <Icon d={Icons.plus} className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="text-end">
                        <div className="font-semibold text-brand-700">
                          E£{(it.unitPrice * it.qty).toFixed(2)}
                        </div>
                        {it.originalUnitPrice && it.originalUnitPrice > it.unitPrice && (
                          <div className="text-[11px] text-ink-500 line-through">
                            E£{(it.originalUnitPrice * it.qty).toFixed(2)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-ink-100 bg-ink-50 px-5 py-4">
            {showGuestForm && (
              <div className="mb-3 space-y-2 rounded-2xl border border-ink-100 bg-white p-3">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                    {t('cart.guestInfo', 'Your details')}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="text-[11px] font-medium text-brand-700 hover:underline"
                  >
                    {t('login.signIn')}
                  </button>
                </div>
                <input
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={t('register.firstName')}
                  className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
                <div className="flex gap-2">
                  <select
                    value={guestPhoneCode}
                    onChange={(e) => setGuestPhoneCode(e.target.value)}
                    className="w-20 rounded-lg border border-ink-200 px-2 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    <option>+20</option>
                    <option>+1</option>
                    <option>+44</option>
                    <option>+61</option>
                    <option>+966</option>
                    <option>+971</option>
                  </select>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder={t('login.phoneLabel')}
                    className="flex-1 rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                {orderType === 'delivery' && (
                  <textarea
                    value={guestAddress}
                    onChange={(e) => setGuestAddress(e.target.value)}
                    placeholder={t('addresses.street')}
                    rows={2}
                    className="w-full resize-none rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                )}
              </div>
            )}
            {memberAddressPicker && (
              <div className="mb-3 space-y-2 rounded-2xl border border-ink-100 bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                    {t('cart.deliverTo', 'Deliver to')}
                  </div>
                  <Link
                    to="/addresses"
                    onClick={() => setDrawerOpen(false)}
                    className="text-[11px] font-medium text-brand-700 hover:underline"
                  >
                    {t('cart.manageAddresses', 'Manage')}
                  </Link>
                </div>

                {savedAddresses && savedAddresses.length > 0 ? (
                  <div className="space-y-1.5">
                    {savedAddresses.map((a) => (
                      <SavedAddressOption
                        key={a.id}
                        address={a}
                        selected={selectedAddressId === a.id}
                        onSelect={() => setSelectedAddressId(a.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-ink-500">
                      {t('cart.noSavedAddresses', 'No saved addresses yet — enter one below or')}{' '}
                      <Link
                        to="/addresses"
                        onClick={() => setDrawerOpen(false)}
                        className="font-medium text-brand-700 hover:underline"
                      >
                        {t('cart.saveOne', 'save one for next time')}
                      </Link>.
                    </p>
                    <textarea
                      value={memberAddress}
                      onChange={(e) => setMemberAddress(e.target.value)}
                      placeholder={t('addresses.street', 'Street, building, apt …')}
                      rows={2}
                      className="w-full resize-none rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}
            {loyaltyEnabled && (isAuthenticated || hasToken2) && loyaltyMe && (
              <div className="mb-3 rounded-2xl border border-brand-200 bg-brand-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-brand-700">
                      {t('loyalty.title', 'Loyalty rewards')}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-ink-900">
                      {(loyaltyMe.balance || 0).toLocaleString()} {t('loyalty.points', 'points')}
                    </div>
                    {loyaltyMe.would_earn > 0 && !redeemPoints && (
                      <div className="text-[11px] text-brand-700">
                        {t('loyalty.earn', '+ {n} points from this order').replace('{n}', loyaltyMe.would_earn)}
                      </div>
                    )}
                  </div>
                  {(loyaltyMe.balance || 0) >= (loyaltySettings?.min_redeem_points || 0) && (
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-900">
                      <input
                        type="checkbox"
                        checked={redeemPoints}
                        onChange={(e) => setRedeemPoints(e.target.checked)}
                        className="h-4 w-4 rounded text-brand-600 focus:ring-brand-400"
                      />
                      {t('loyalty.use', 'Redeem')}
                    </label>
                  )}
                </div>
                {redeemPoints && (
                  <div className="mt-2 rounded-xl bg-white px-3 py-2 text-xs">
                    {discountPreview && discountPreview.max_discount > 0 ? (
                      <>
                        <div className="font-medium text-ink-900">
                          {t('loyalty.using', 'Using {n} points').replace('{n}', pointsToRedeem)}
                        </div>
                        <div className="text-brand-700">
                          −E£{loyaltyDiscount.toFixed(2)} {t('loyalty.off', 'off this order')}
                        </div>
                      </>
                    ) : (
                      <div className="text-ink-500">
                        {t('loyalty.notEnough', 'Not enough points to redeem on this order.')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {paymentMethods && paymentMethods.length > 0 && (
              <div className="mb-3 space-y-2 rounded-2xl border border-ink-100 bg-white p-3">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                  {t('cart.paymentMethod', 'Payment method')}
                </div>
                <div className="space-y-1.5">
                  {paymentMethods.map((m) => (
                    <PaymentMethodOption
                      key={m.key}
                      method={m}
                      selected={selectedMethod?.key === m.key}
                      onSelect={() => setSelectedMethod(m)}
                    />
                  ))}
                </div>
              </div>
            )}
            {error && (
              <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}
            {/* Promo code (Ticket 47, AC38-41) */}
            <div className="mb-3">
              {!promo ? (
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-600">{t('promo.haveCode', 'Have a promo code?')}</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyPromo(); } }}
                      placeholder={t('promo.placeholder', 'Enter code')}
                      className="flex-1 rounded-lg border border-ink-200 px-3 py-2 text-sm uppercase focus:border-brand-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={applyPromo}
                      disabled={promoLoading || !promoInput.trim()}
                      className="rounded-lg bg-ink-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                    >
                      {promoLoading ? '…' : t('promo.apply', 'Apply')}
                    </button>
                  </div>
                  {promoError && <p className="mt-1 text-xs text-red-600">{promoError}</p>}
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-lg bg-brand-50 px-3 py-2">
                  <span className="text-sm font-medium text-brand-700">
                    🎉 {promo.code} {t('promo.applied', 'applied')} — −E£{promoDiscount.toFixed(2)}
                  </span>
                  <button type="button" onClick={removePromo} className="text-xs font-medium text-ink-500 hover:text-red-600">
                    {t('promo.remove', 'Remove')}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-700">
                <span>{t('common.subtotal')}</span>
                <span>E£{subtotal.toFixed(2)}</span>
              </div>
              {deliveryFee > 0 && (
                <div className="flex justify-between text-ink-700">
                  <span>{t('common.delivery')}</span>
                  <span>E£{deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-700">
                <span>{t('common.tax')}</span>
                <span>E£{tax.toFixed(2)}</span>
              </div>
              {loyaltyDiscount > 0 && (
                <div className="flex justify-between text-brand-700">
                  <span>{t('loyalty.discount', 'Loyalty discount')}</span>
                  <span>−E£{loyaltyDiscount.toFixed(2)}</span>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between text-brand-700">
                  <span>{t('promo.discount', 'Promo discount')}{promo?.code ? ` (${promo.code})` : ''}</span>
                  <span>−E£{promoDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="mt-2 flex justify-between border-t border-ink-200 pt-2 text-base font-semibold">
                <span>{t('common.total')}</span>
                <span className="text-brand-700">E£{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          )}
        </div>

        {/* Sticky footer — Place Order is always reachable, no matter how
            many checkout panels are expanded above. */}
        {items.length > 0 && (
          <div
            className="flex-shrink-0 border-t border-ink-100 bg-white px-5 py-3 shadow-[0_-4px_12px_-8px_rgba(15,23,42,0.15)]"
            style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0.75rem), 0.75rem)' }}
          >
            <div className="mb-2 flex items-center justify-between text-sm font-semibold">
              <span>{t('common.total')}</span>
              <span className="text-brand-700">E£{total.toFixed(2)}</span>
            </div>
            <button
              onClick={checkout}
              disabled={submitting || bootstrapping || !guestComplete || !memberAddressComplete}
              className="btn-primary w-full disabled:opacity-60"
            >
              {submitting || bootstrapping ? '…' : t('cart.checkout')}
            </button>
          </div>
        )}
      </aside>

      {/* Auth wall overlay — shown when customer_require_login is ON and the
          shopper is anonymous. OTP success re-triggers checkout automatically. */}
      {showAuthModal && (
        <CheckoutAuthModal
          onSuccess={() => {
            setShowAuthModal(false);
            // Mark that a checkout should re-run once this render cycle
            // reflects the new auth state (isAuthenticated / hasToken).
            setPendingCheckoutAfterAuth(true);
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {/* Dine-in table-selection overlay — launched by the checkout guard when a
          dine-in order has no table bound. Picking a table unblocks checkout. */}
      {showTableModal && (
        <div className="absolute inset-0 z-[60] flex items-end justify-center md:items-center">
          <div
            className="absolute inset-0 bg-ink-900/60"
            onClick={() => setShowTableModal(false)}
          />
          <div className="relative w-full max-w-lg overflow-hidden rounded-t-3xl bg-white p-5 shadow-xl md:rounded-3xl">
            <button
              onClick={() => setShowTableModal(false)}
              className="absolute end-4 top-4 grid h-9 w-9 place-content-center rounded-full bg-ink-100 text-ink-700 hover:bg-ink-200"
              aria-label={t('common.close')}
            >
              <Icon d={Icons.close} className="h-4 w-4" />
            </button>
            <h3 className="font-display text-lg font-semibold text-ink-900">
              {t('cart.selectTableTitle', 'Select your table')}
            </h3>
            <p className="mt-1 text-sm text-ink-500">
              {t('cart.tableRequired', 'Please select your table number to complete your order.')}
            </p>
            <div className="mt-4 grid max-h-[55vh] grid-cols-3 gap-2 overflow-y-auto">
              {(tables || []).map((tb) => {
                const occupied =
                  tb.status && String(tb.status).toLowerCase() !== 'available';
                return (
                  <button
                    key={tb.id}
                    disabled={occupied}
                    onClick={() => {
                      setTable(tb);
                      setOrderType('dinein');
                      setError(null);
                      setShowTableModal(false);
                    }}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-center transition ${
                      occupied
                        ? 'cursor-not-allowed border-ink-100 text-ink-300'
                        : 'border-ink-200 text-ink-700 hover:border-brand-600 hover:bg-brand-50'
                    }`}
                  >
                    <Icon d={Icons.table} className="h-5 w-5" />
                    <span className="font-display text-base font-bold">
                      {tb.name || `#${tb.id}`}
                    </span>
                    <span className="text-[11px] text-ink-500">
                      {occupied ? t('table.occupied') : `${tb.seats ?? ''} ${t('table.seats')}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
