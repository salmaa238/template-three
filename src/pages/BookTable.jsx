import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/hooks.js';
import { clearCustomerToken, getCustomerToken } from '../api/client.js';

const times = [
  '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM',
  '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM',
];

export default function BookTable() {
  const { t } = useT();
  const navigate = useNavigate();
  const { isAuthenticated, customer, setCustomer } = useAuth();

  const [form, setForm] = useState({
    date: '',
    time: '',
    party: 2,
    name: customer?.name || '',
    phone: customer?.phone || '',
    notes: '',
    occasion: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();

    // Reservations are guest-friendly — the form already collects name + phone,
    // which the backend uses to find-or-create a Customer record.

    setError(null);
    setSubmitting(true);
    try {
      await api.createBooking({
        date: form.date,
        time: form.time,
        party: form.party,
        name: form.name,
        phone: form.phone,
        notes: form.notes || null,
        occasion: form.occasion || null,
      });
      setSubmitted(true);
      // Logged-in users have a /bookings page; guests don't, so route them home.
      setTimeout(() => navigate(isAuthenticated ? '/bookings' : '/'), 1800);
    } catch (err) {
      if (err.status === 401) {
        clearCustomerToken();
        setCustomer && setCustomer(null);
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <section className="bg-gradient-to-br from-brand-50 via-white to-ink-50">
        <div className="mx-auto max-w-md px-4 py-20 md:px-8">
          <div className="card p-8 text-center">
            <div className="mx-auto grid h-16 w-16 place-content-center rounded-full bg-emerald-500 text-white">
              <Icon d={Icons.check} className="h-8 w-8" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold">
              {t('book.requested')}
            </h1>
            <p className="mt-2 text-sm text-ink-500">{t('book.requestedSub')}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={t('book.eyebrow')}
        title={t('book.title')}
        subtitle={t('book.subtitle')}
      />
      <section className="mx-auto max-w-5xl px-4 py-10 md:px-8">
        <form onSubmit={submit} className="grid gap-6 md:grid-cols-[1fr_360px]">
          <div className="card space-y-6 p-6">
            <div>
              <label className="label">{t('book.partySize')}</label>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setForm({ ...form, party: n })}
                    className={`h-11 w-11 rounded-full border text-sm font-medium ${
                      form.party === n
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-ink-200 bg-white text-ink-700 hover:border-ink-500'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">{t('book.date')}</label>
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">{t('book.occasionOptional')}</label>
                <select
                  value={form.occasion}
                  onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                  className="input"
                >
                  <option value="">{t('book.noOccasion')}</option>
                  <option value="birthday">{t('book.birthday')}</option>
                  <option value="anniversary">{t('book.anniversary')}</option>
                  <option value="dateNight">{t('book.dateNight')}</option>
                  <option value="business">{t('book.business')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">{t('book.time')}</label>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {times.map((tm) => (
                  <button
                    key={tm}
                    type="button"
                    onClick={() => setForm({ ...form, time: tm })}
                    className={`rounded-xl border px-2 py-2.5 text-sm font-medium ${
                      form.time === tm
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-ink-200 bg-white text-ink-700 hover:border-ink-500'
                    }`}
                  >
                    {tm}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">{t('book.yourName')}</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">{t('book.phone')}</label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            <div>
              <label className="label">{t('book.notes')}</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="input min-h-[90px] resize-none"
                placeholder={t('book.notesPlaceholder')}
              />
            </div>
          </div>

          <aside className="space-y-4">
            <div className="card p-5">
              <div className="text-xs font-semibold uppercase tracking-widest text-ink-500">
                {t('book.summary')}
              </div>
              <div className="mt-3 space-y-2.5 text-sm">
                <Row
                  icon={Icons.user}
                  label={t('book.party')}
                  value={`${form.party} ${form.party === 1 ? t('book.guest') : t('book.guests')}`}
                />
                <Row icon={Icons.calendar} label={t('book.date')} value={form.date || '—'} />
                <Row icon={Icons.clock} label={t('book.time')} value={form.time || '—'} />
                {form.occasion && (
                  <Row icon={Icons.star} label={t('book.occasion')} value={form.occasion} />
                )}
              </div>

              {error && (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary mt-5 w-full !py-3 disabled:opacity-60"
                disabled={!form.date || !form.time || submitting}
              >
                {submitting ? '…' : t('book.confirm')}
              </button>
            </div>
            <div className="card p-5">
              <div className="text-xs font-semibold uppercase tracking-widest text-ink-500">
                {t('book.goodToKnow')}
              </div>
              <ul className="mt-3 space-y-2 text-sm text-ink-700">
                <li className="flex gap-2">
                  <Icon d={Icons.check} className="mt-0.5 h-4 w-4 text-brand-600" />
                  {t('book.hold15')}
                </li>
                <li className="flex gap-2">
                  <Icon d={Icons.check} className="mt-0.5 h-4 w-4 text-brand-600" />
                  {t('book.cancel4h')}
                </li>
              </ul>
            </div>
          </aside>
        </form>
      </section>
    </>
  );
}

function Row({ icon, label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-ink-500">
        <Icon d={icon} className="h-4 w-4" />
        {label}
      </span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
