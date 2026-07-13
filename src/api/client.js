// Lightweight fetch wrapper for the Storefront API.
// Reads VITE_API_BASE_URL + VITE_RESTAURANT_TOKEN from .env and the customer
// access token from localStorage (key: storefront_customer_token).

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const RESTAURANT_TOKEN = import.meta.env.VITE_RESTAURANT_TOKEN || '';
const CUSTOMER_TOKEN_KEY = 'storefront_customer_token';

export function getCustomerToken() {
  try {
    return localStorage.getItem(CUSTOMER_TOKEN_KEY) || '';
  } catch (_) {
    return '';
  }
}

export function setCustomerToken(token) {
  try {
    if (token) localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    else localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  } catch (_) {
    // ignore
  }
}

export function clearCustomerToken() {
  setCustomerToken(null);
}

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

export async function apiFetch(path, { method = 'GET', body, headers = {}, lang } = {}) {
  if (!BASE_URL) {
    throw new ApiError('VITE_API_BASE_URL is not set', 0, null);
  }
  if (!RESTAURANT_TOKEN) {
    throw new ApiError('VITE_RESTAURANT_TOKEN is not set', 0, null);
  }

  const customerToken = getCustomerToken();
  const finalHeaders = {
    Accept: 'application/json',
    'X-Restaurant-Token': RESTAURANT_TOKEN,
    ...(customerToken ? { Authorization: `Bearer ${customerToken}` } : {}),
    ...headers,
  };

  let url = BASE_URL + path;
  if (lang) {
    url += (url.includes('?') ? '&' : '?') + 'lang=' + encodeURIComponent(lang);
  }

  const init = { method, headers: finalHeaders };
  if (body !== undefined && body !== null) {
    finalHeaders['Content-Type'] = 'application/json';
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(url, init);
  } catch (e) {
    throw new ApiError('Network error: ' + e.message, 0, null);
  }

  const text = await res.text();
  let json = null;
  if (text) {
    try { json = JSON.parse(text); } catch (_) { /* leave as null */ }
  }

  if (!res.ok) {
    const msg = (json && json.message) || `${method} ${path} failed (${res.status})`;
    throw new ApiError(msg, res.status, json);
  }

  return json;
}

// Convenience helpers ─────────────────────────────────────────────────────────
export const apiGet    = (path, opts)        => apiFetch(path, { ...opts, method: 'GET' });
export const apiPost   = (path, body, opts)  => apiFetch(path, { ...opts, method: 'POST', body });
export const apiPatch  = (path, body, opts)  => apiFetch(path, { ...opts, method: 'PATCH', body });
export const apiDelete = (path, opts)        => apiFetch(path, { ...opts, method: 'DELETE' });
