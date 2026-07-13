import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon, Icons } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Logout() {
  const { t } = useT();
  const { logout, isAuthenticated } = useAuth();
  const [stage, setStage] = useState('confirm');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (stage === 'done') {
      const timer = setTimeout(() => navigate('/'), 3000);
      return () => clearTimeout(timer);
    }
  }, [stage, navigate]);

  const confirmLogout = async () => {
    setBusy(true);
    try {
      if (isAuthenticated) await logout();
    } catch (_) {
      // ignore — token is wiped client-side regardless
    } finally {
      setBusy(false);
      setStage('done');
    }
  };

  return (
    <section className="bg-gradient-to-br from-brand-50 via-white to-ink-50">
      <div className="mx-auto max-w-md px-4 py-20 md:px-8">
        <div className="card p-8 text-center">
          {stage === 'confirm' ? (
            <>
              <div className="mx-auto grid h-16 w-16 place-content-center rounded-full bg-ink-100 text-ink-700">
                <Icon d={Icons.logout} className="h-7 w-7" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-bold">
                {t('logout.title')}
              </h1>
              <p className="mt-2 text-sm text-ink-500">{t('logout.sub')}</p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link to="/" className="btn-outline flex-1 !py-3">
                  {t('logout.stay')}
                </Link>
                <button
                  onClick={confirmLogout}
                  disabled={busy}
                  className="btn-primary flex-1 !py-3 disabled:opacity-60"
                >
                  {busy ? '…' : t('logout.yes')}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto grid h-16 w-16 place-content-center rounded-full bg-emerald-500 text-white">
                <Icon d={Icons.check} className="h-7 w-7" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-bold">
                {t('logout.done')}
              </h1>
              <p className="mt-2 text-sm text-ink-500">{t('logout.doneSub')}</p>
              <Link to="/" className="btn-primary mt-6 inline-flex !py-3">
                {t('success.backToMenu')}
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
