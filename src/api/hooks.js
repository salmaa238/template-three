// Tiny data-fetching hooks built on top of api/client.js.
// Each hook returns { data, loading, error, reload } so pages can drop in.

import { useCallback, useEffect, useState } from 'react';
import { apiGet, apiPost, apiPatch, apiDelete } from './client.js';
import { useT } from '../i18n/LanguageContext.jsx';
import { readRestaurantCache, writeRestaurantCache } from './restaurant-cache.js';
import { applyThemeFromRestaurant } from './theme.js';

function useApiResource(path, { deps = [], enabled = true, skip = false, pollMs = 0 } = {}) {
  const { lang } = useT();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (skip || !enabled || !path) return;
    setLoading(true);
    setError(null);
    try {
      const json = await apiGet(path, { lang });
      setData(json?.data ?? null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [path, lang, enabled, skip]);

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, lang, enabled, skip, ...deps]);

  // Background polling: silently refetch every pollMs while the tab is
  // visible. Doesn't flip the loading flag (no UI flicker) and swallows
  // errors so a transient blip doesn't wipe the last good payload. Used by
  // order pages to reflect status changes made on the Zad dashboard.
  useEffect(() => {
    if (!pollMs || skip || !enabled || !path) return;
    let cancelled = false;
    const tick = async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        const json = await apiGet(path, { lang });
        if (!cancelled) setData(json?.data ?? null);
      } catch (_) { /* ignore polling errors */ }
    };
    const id = setInterval(tick, pollMs);
    return () => { cancelled = true; clearInterval(id); };
  }, [path, lang, enabled, skip, pollMs]);

  return { data, loading, error, reload };
}

// useRestaurant: seed from cache so subsequent visits never flash, persist
// the fresh payload on every successful fetch, and re-apply the theme
// whenever new data arrives.
export function useRestaurant() {
  const { lang } = useT();
  const [data, setData] = useState(() => readRestaurantCache());
  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setError(null);
    if (!data) setLoading(true);
    try {
      const json = await apiGet('/restaurant', { lang });
      const payload = json?.data ?? null;
      if (payload) {
        setData(payload);
        writeRestaurantCache(payload);
        applyThemeFromRestaurant(payload);
      }
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  return { data, loading, error, reload };
}
export const useCategories = ()        => useApiResource('/categories');
export const useMenu       = ()        => useApiResource('/menu');
export const useOffers     = ()        => useApiResource('/offers');
export const usePaymentMethods = (orderType) => useApiResource(
  orderType ? `/payment-methods?order_type=${encodeURIComponent(orderType)}` : '/payment-methods',
  { deps: [orderType] }
);
export const useLoyaltySettings = () => useApiResource('/loyalty/settings');
export const useLoyaltyMe = ({ subtotal = 0, skip } = {}) => useApiResource(
  `/loyalty/me?subtotal=${encodeURIComponent(subtotal)}`,
  { skip, deps: [subtotal] }
);
export const useTables     = ()        => useApiResource('/tables');
export const useTable      = (hash)    => useApiResource(hash ? `/tables/${hash}` : null);
export const usePolicy     = (slug)    => useApiResource(slug ? `/policies/${slug}` : null);
// Stable accessor for the restaurant's currency symbol. Falls back to `E£`
// (Egyptian pound) so prices never render naked when /restaurant hasn't
// resolved yet — match the storefront's default operating region.
export function useCurrencySymbol() {
  const { data: restaurant } = useRestaurant();
  return restaurant?.currency?.symbol || 'E£';
}

// Normalises a slug / pill id to a comparable token ("dine_in", "dine-in",
// "dinein" all collapse to "dinein").
const normSlug = (s) => String(s || '').replace(/[\s_-]/g, '').toLowerCase();

// Map the local pill ids to their back-office slugs.
const PILL_TO_SLUG = { dinein: 'dine_in', pickup: 'pickup', delivery: 'delivery' };

// Maps the back-office configuration onto the storefront UI:
//  - digitalMenu: the global "Allow Orders" switch is off → read-only catalog
//    (hide the fulfillment bar, add-to-cart, and checkout entry points).
//  - isOrderTypeEnabled(pillId): whether a fulfillment channel should show,
//    driven by each order type's `enable_from_customer_site` flag.
// Defaults to "ordering on / show all" when the API hasn't supplied the fields
// yet, so older API responses keep working.
export function useStorefrontMode() {
  const { data: restaurant } = useRestaurant();

  const orderingEnabled = restaurant?.allow_customer_to_place_orders !== false;

  const types = Array.isArray(restaurant?.order_types) ? restaurant.order_types : null;
  const enabledSlugs = types
    ? new Set(
        types
          .filter((ot) => ot && ot.enable_from_customer_site !== false)
          .map((ot) => normSlug(ot.slug))
      )
    : null;

  const isOrderTypeEnabled = (pillId) => {
    if (!enabledSlugs) return true; // no config yet → show all (back-compat)
    return (
      enabledSlugs.has(normSlug(PILL_TO_SLUG[pillId] || pillId)) ||
      enabledSlugs.has(normSlug(pillId))
    );
  };

  const waiterCfg = restaurant?.waiter_request || null;

  return {
    orderingEnabled,
    digitalMenu: !orderingEnabled,
    isOrderTypeEnabled,
    orderTypes: types,
    // Checkout requires a logged-in customer (no guest path).
    requireLogin: restaurant?.customer_require_login === true,
    // Dine-in must be bound to a table before checkout (dashboard toggle).
    tableRequired: restaurant?.table_required_for_dine_in === true,
    // Call-waiter widget config + its device / QR visibility rules.
    waiter: {
      enabled: waiterCfg?.enabled === true,
      onDesktop: waiterCfg ? waiterCfg.on_desktop !== false : true,
      onMobile: waiterCfg ? waiterCfg.on_mobile !== false : true,
      onlyWhenQr: waiterCfg?.only_when_open_via_qr === true,
    },
  };
}

export const useOrders     = ({ skip, pollMs } = {}) => useApiResource('/orders',   { skip, pollMs });
export const useOrder      = (id, { pollMs } = {}) => useApiResource(id ? `/orders/${id}` : null, { pollMs });
export const useAddresses  = ({ skip } = {}) => useApiResource('/addresses',{ skip });
export const useBookings   = ({ skip } = {}) => useApiResource('/bookings', { skip });
export const useMe         = ({ skip } = {}) => useApiResource('/me',       { skip });

// Mutators — small wrappers so pages can call .createOrder() etc. without
// importing the raw client. They throw on error; callers decide how to handle.
export const api = {
  // auth
  register : (body) => apiPost('/auth/register', body),
  login    : (body) => apiPost('/auth/login', body),
  otpSend  : (body) => apiPost('/auth/otp/send', body),
  otpVerify: (body) => apiPost('/auth/otp/verify', body),
  logout   : ()     => apiPost('/auth/logout'),

  // profile
  me          : ()     => apiGet('/me'),
  updateMe    : (body) => apiPatch('/me', body),

  // addresses
  listAddresses : ()        => apiGet('/addresses'),
  createAddress : (body)    => apiPost('/addresses', body),
  updateAddress : (id, body)=> apiPatch(`/addresses/${id}`, body),
  deleteAddress : (id)      => apiDelete(`/addresses/${id}`),

  // orders
  listOrders   : ()        => apiGet('/orders'),
  getOrder     : (id)      => apiGet(`/orders/${id}`),
  createOrder  : (body)    => apiPost('/orders', body),
  payOrderPaymob : (id, body) => apiPost(`/orders/${id}/pay-paymob`, body),
  reorder      : (id)      => apiPost(`/orders/${id}/reorder`),
  helpOrder    : (id, body)=> apiPost(`/orders/${id}/help`, body),

  // bookings
  listBookings  : ()    => apiGet('/bookings'),
  createBooking : (body)=> apiPost('/bookings', body),

  // call waiter
  callWaiter : (body) => apiPost('/waiter-requests', body),

  // loyalty
  loyaltyMe       : (subtotal)=> apiGet(`/loyalty/me?subtotal=${encodeURIComponent(subtotal ?? 0)}`),
  loyaltyPreview  : (body)    => apiPost('/loyalty/preview', body),

  // promo codes (Ticket 47) — validate a code against the current cart
  validatePromo   : (body)    => apiPost('/validate-promo', body),
};
