// Tiny localStorage cache for the /restaurant payload.
// Used to:
//  1. Seed the initial state of useRestaurant() so the very first paint after
//     a hard reload already has the right name / logo / theme.
//  2. Let main.jsx apply the theme palette synchronously before React mounts,
//     so brand colors never flash from the default orange to the real value.

const KEY = 'storefront_restaurant_cache_v1';

export function readRestaurantCache() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

export function writeRestaurantCache(data) {
  if (!data) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (_) {
    // quota / safari private mode — ignore
  }
}

export function clearRestaurantCache() {
  try {
    localStorage.removeItem(KEY);
  } catch (_) {
    // ignore
  }
}
