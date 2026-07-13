import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLoyaltyMe, useLoyaltySettings } from '../api/hooks.js';

export default function Profile() {
  const { t } = useT();
  const navigate = useNavigate();
  const { customer, isAuthenticated, bootstrapping, updateMe } = useAuth();
  const { data: loyaltySettings } = useLoyaltySettings();
  const { data: loyaltyMe } = useLoyaltyMe({ skip: !isAuthenticated });

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    birthday: '',
  });
  const [prefs, setPrefs] = useState({ promo: false, sms: false, receipts: true });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!bootstrapping && !isAuthenticated) {
      navigate('/login');
    }
  }, [bootstrapping, isAuthenticated, navigate]);

  useEffect(() => {
    if (customer) {
      setForm({
        firstName: customer.first_name || '',
        lastName: customer.last_name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        birthday: customer.birthday ? String(customer.birthday).slice(0, 10) : '',
      });
      setPrefs((p) => ({ ...p, promo: !!customer.marketing }));
    }
  }, [customer]);

  const save = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await updateMe({
        first_name: form.firstName,
        last_name: form.lastName,
        email: form.email || null,
        phone: form.phone || null,
        birthday: form.birthday || null,
        marketing: prefs.promo,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const initials = (form.firstName?.[0] || '') + (form.lastName?.[0] || '');

  return (
    <>
      <PageHeader
        eyebrow={t('profile.eyebrow')}
        title={t('profile.title')}
        subtitle={t('profile.subtitle')}
      />
      <section className="mx-auto max-w-4xl px-4 py-10 md:px-8">
        <div className="grid gap-6 md:grid-cols-[260px_1fr]">
          <div className="card p-6 text-center md:sticky md:top-24 md:self-start">
            <div className="mx-auto grid h-24 w-24 place-content-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-display text-3xl font-bold text-white">
              {initials || '—'}
            </div>
            <div className="mt-4 font-display text-lg font-semibold">
              {form.firstName} {form.lastName}
            </div>
            <div className="text-sm text-ink-500">{form.email}</div>
            {loyaltySettings?.enabled && loyaltyMe && (
              <div className="mt-4 rounded-2xl bg-gradient-to-br from-brand-50 to-brand-100 p-3 text-center ring-1 ring-brand-200">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-brand-700">
                  {t('loyalty.title', 'Loyalty rewards')}
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold text-brand-700">
                  {(loyaltyMe.balance || 0).toLocaleString()}
                </div>
                <div className="text-[11px] text-ink-500">
                  {t('loyalty.points', 'points')}
                </div>
              </div>
            )}
            <Link to="/logout" className="btn-outline mt-4 w-full !py-2 !text-xs">
              {t('logout.title')}
            </Link>
          </div>

          <form onSubmit={save} className="space-y-6">
            <div className="card p-6">
              <div className="mb-4 font-display text-lg font-semibold">
                {t('profile.personalDetails')}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">{t('profile.firstName')}</label>
                  <input
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">{t('profile.lastName')}</label>
                  <input
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">{t('profile.email')}</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">{t('profile.phone')}</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">{t('profile.birthday')}</label>
                  <input
                    type="date"
                    value={form.birthday}
                    onChange={(e) => setForm({ ...form, birthday: e.target.value })}
                    className="input"
                  />
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="mb-4 font-display text-lg font-semibold">
                {t('profile.notifications')}
              </div>
              <div className="space-y-2">
                {[
                  { id: 'receipts', label: t('profile.receipts') },
                  { id: 'sms', label: t('profile.sms') },
                  { id: 'promo', label: t('profile.promo') },
                ].map((p) => (
                  <label
                    key={p.id}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-ink-200 px-4 py-3 hover:bg-ink-50"
                  >
                    <span className="text-sm">{p.label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={prefs[p.id]}
                      onClick={() => setPrefs({ ...prefs, [p.id]: !prefs[p.id] })}
                      className={`relative h-6 w-11 rounded-full transition ${
                        prefs[p.id] ? 'bg-brand-600' : 'bg-ink-200'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                          prefs[p.id] ? 'start-5' : 'start-0.5'
                        }`}
                      />
                    </button>
                  </label>
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`chip ${
                  saved ? 'bg-emerald-50 text-emerald-700' : 'bg-transparent text-transparent'
                }`}
              >
                <Icon d={Icons.check} className="h-3.5 w-3.5" /> {t('profile.saved')}
              </span>
              <div className="flex gap-2">
                <button type="reset" className="btn-outline">
                  {t('common.reset')}
                </button>
                <button type="submit" disabled={busy} className="btn-primary disabled:opacity-60">
                  {busy ? '…' : t('common.saveChanges')}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
