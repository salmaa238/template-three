import { registerSW } from 'virtual:pwa-register';

let _onUpdate = () => {};
let _onReady = () => {};
let _updateSW = () => Promise.resolve();

export function setupPWA({ onNeedRefresh, onOfflineReady } = {}) {
  if (onNeedRefresh) _onUpdate = onNeedRefresh;
  if (onOfflineReady) _onReady = onOfflineReady;

  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  _updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      _onUpdate();
    },
    onOfflineReady() {
      _onReady();
    },
  });
}

export function applyUpdate() {
  return _updateSW(true);
}
