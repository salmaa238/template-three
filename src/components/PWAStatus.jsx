import { useEffect, useState } from 'react';
import { setupPWA, applyUpdate } from '../pwa.js';
import { Icon, Icons } from './Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useRestaurant } from '../api/hooks.js';

const INSTALL_DISMISSED_KEY = 'pwa-install-dismissed-at';
const DISMISS_TTL_MS = 1000 * 60 * 60 * 24 * 7;

function isIos() {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
}

function isStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

export default function PWAStatus() {
  const { t } = useT();
  const { data: restaurant } = useRestaurant();
  const [installEvt, setInstallEvt] = useState(null);
  const [showInstall, setShowInstall] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [offlineDismissed, setOfflineDismissed] = useState(false);

  useEffect(() => {
    setupPWA({
      onNeedRefresh: () => setUpdateReady(true),
      onOfflineReady: () => setOfflineReady(true),
    });
  }, []);

  useEffect(() => {
    if (isStandalone()) return;

    const dismissedAt = Number(localStorage.getItem(INSTALL_DISMISSED_KEY) || 0);
    if (Date.now() - dismissedAt < DISMISS_TTL_MS) return;

    const onPrompt = (e) => {
      e.preventDefault();
      setInstallEvt(e);
      setShowInstall(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);

    if (isIos() && !window.navigator.standalone) {
      const timer = setTimeout(() => setShowIosHelp(true), 4000);
      return () => {
        window.removeEventListener('beforeinstallprompt', onPrompt);
        clearTimeout(timer);
      };
    }

    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  useEffect(() => {
    const onInstalled = () => {
      setShowInstall(false);
      setShowIosHelp(false);
    };
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  }, []);

  const dismissInstall = () => {
    localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
    setShowInstall(false);
    setShowIosHelp(false);
  };

  const install = async () => {
    if (!installEvt) return;
    installEvt.prompt();
    const result = await installEvt.userChoice;
    if (result.outcome === 'dismissed') dismissInstall();
    setInstallEvt(null);
    setShowInstall(false);
  };

  return (
    <>
      {updateReady && (
        <div className="fixed inset-x-0 top-0 z-[200] flex justify-center px-4 pt-3">
          <div className="flex w-full max-w-xl items-center gap-3 rounded-2xl bg-ink-900 px-4 py-3 text-white shadow-xl">
            <div className="grid h-9 w-9 flex-shrink-0 place-content-center rounded-full bg-brand-600">
              <Icon d={Icons.bell} className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1 text-sm">
              <div className="font-semibold">{t('pwa.newVersion')}</div>
              <div className="text-xs text-white/70">{t('pwa.refreshHint')}</div>
            </div>
            <button
              onClick={() => applyUpdate()}
              className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold hover:bg-brand-700"
            >
              {t('pwa.reload')}
            </button>
            <button
              onClick={() => setUpdateReady(false)}
              className="grid h-9 w-9 place-content-center rounded-full text-white/70 hover:bg-white/10"
              aria-label={t('common.close')}
            >
              <Icon d={Icons.close} className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {offlineReady && !offlineDismissed && (
        <div className="fixed bottom-4 end-4 z-[150]">
          <div className="flex items-center gap-3 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800 shadow-soft">
            <Icon d={Icons.check} className="h-4 w-4" />
            {t('pwa.offlineReady')}
            <button
              onClick={() => setOfflineDismissed(true)}
              className="text-emerald-800/70 hover:text-emerald-900"
              aria-label={t('common.close')}
            >
              <Icon d={Icons.close} className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {(showInstall || showIosHelp) && (
        <div className="fixed inset-x-0 bottom-0 z-[150] flex justify-center px-3 pb-3 md:bottom-6 md:end-6 md:start-auto md:justify-end md:pb-0 md:pe-0">
          <div className="w-full max-w-sm rounded-2xl border border-ink-100 bg-white p-4 shadow-2xl">
            <div className="flex items-start gap-3">
              {restaurant?.logo ? (
                <img
                  src={restaurant.logo}
                  alt={restaurant?.name || ''}
                  className="h-12 w-12 flex-shrink-0 rounded-xl object-cover"
                />
              ) : (
                // Fallback: a clean text-initial monogram (never the template's
                // default "S" icon) so the prompt stays on-brand without a logo.
                <div className="grid h-12 w-12 flex-shrink-0 place-content-center rounded-xl bg-brand-600 font-display text-xl font-bold text-white">
                  {(restaurant?.name?.[0] || t('brand.letter') || '').toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-display text-base font-semibold">
                  {t('pwa.installTitle')
                    .replace('{name}', restaurant?.name || '')
                    .replace(/\s{2,}/g, ' ')
                    .trim()}
                </div>
                <div className="mt-0.5 text-sm text-ink-500">
                  {showIosHelp ? t('pwa.iosBody') : t('pwa.installBody')}
                </div>
              </div>
              <button
                onClick={dismissInstall}
                className="grid h-7 w-7 flex-shrink-0 place-content-center rounded-full text-ink-500 hover:bg-ink-100"
                aria-label={t('common.close')}
              >
                <Icon d={Icons.close} className="h-4 w-4" />
              </button>
            </div>

            {showInstall && installEvt && (
              <div className="mt-4 flex gap-2">
                <button onClick={dismissInstall} className="btn-outline flex-1 !py-2">
                  {t('pwa.notNow')}
                </button>
                <button onClick={install} className="btn-primary flex-1 !py-2">
                  {t('pwa.install')}
                </button>
              </div>
            )}

            {showIosHelp && (
              <ol className="mt-4 space-y-2 rounded-xl bg-ink-50 p-3 text-xs text-ink-700">
                <li className="flex items-start gap-2">
                  <span className="grid h-5 w-5 flex-shrink-0 place-content-center rounded-full bg-ink-900 text-[10px] font-bold text-white">
                    1
                  </span>
                  {t('pwa.iosStep1Pre')} <strong>{t('pwa.iosStep1Bold')}</strong>{' '}
                  {t('pwa.iosStep1Post')}
                </li>
                <li className="flex items-start gap-2">
                  <span className="grid h-5 w-5 flex-shrink-0 place-content-center rounded-full bg-ink-900 text-[10px] font-bold text-white">
                    2
                  </span>
                  {t('pwa.iosStep2Pre')} <strong>{t('pwa.iosStep2Bold')}</strong>.
                </li>
                <li className="flex items-start gap-2">
                  <span className="grid h-5 w-5 flex-shrink-0 place-content-center rounded-full bg-ink-900 text-[10px] font-bold text-white">
                    3
                  </span>
                  {t('pwa.iosStep3Pre')} <strong>{t('pwa.iosStep3Bold')}</strong>{' '}
                  {t('pwa.iosStep3Post')}
                </li>
              </ol>
            )}
          </div>
        </div>
      )}
    </>
  );
}
