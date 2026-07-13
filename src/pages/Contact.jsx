import { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import { useRestaurant } from '../api/hooks.js';
import { useT } from '../i18n/LanguageContext.jsx';

export default function Contact() {
  const { t } = useT();
  const { data: restaurant } = useRestaurant();
  const hours = Array.isArray(restaurant?.hours) ? restaurant.hours : [];
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: t('contact.generalQ'),
    message: '',
  });
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 3500);
    setForm({ name: '', email: '', subject: t('contact.generalQ'), message: '' });
  };

  return (
    <>
      <PageHeader
        eyebrow={t('contact.eyebrow')}
        title={t('contact.title')}
        subtitle={t('contact.subtitle')}
      />
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="card overflow-hidden">
            <div className="aspect-[16/8] bg-ink-100">
              <img
                src="https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1400&q=80"
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
            <form onSubmit={submit} className="space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">{t('contact.yourName')}</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">{t('contact.email')}</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input"
                  />
                </div>
              </div>
              <div>
                <label className="label">{t('contact.subject')}</label>
                <select
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="input"
                >
                  <option>{t('contact.generalQ')}</option>
                  <option>{t('contact.privateEvent')}</option>
                  <option>{t('contact.press')}</option>
                  <option>{t('contact.feedback')}</option>
                  <option>{t('contact.careers')}</option>
                </select>
              </div>
              <div>
                <label className="label">{t('contact.message')}</label>
                <textarea
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="input min-h-[140px] resize-none"
                  placeholder={t('contact.messagePlaceholder')}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className={`chip ${
                    sent
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-transparent text-transparent'
                  }`}
                >
                  <Icon d={Icons.check} className="h-3.5 w-3.5" /> {t('contact.sent')}
                </span>
                <button type="submit" className="btn-primary">
                  {t('contact.send')}
                </button>
              </div>
            </form>
          </div>

          <aside className="space-y-4">
            <InfoCard
              icon={Icons.pin}
              title={t('contact.visitUs')}
              lines={[restaurant?.address]}
            />
            <InfoCard
              icon={Icons.phone}
              title={t('contact.call')}
              lines={[restaurant?.phone, restaurant?.phone ? t('contact.callSub') : null]}
            />
            <InfoCard
              icon={Icons.mail}
              title={t('contact.emailCard')}
              lines={[restaurant?.email]}
            />
            {hours.length > 0 && (
              <div className="card p-5">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-content-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon d={Icons.clock} className="h-5 w-5" />
                  </div>
                  <div className="font-semibold">{t('contact.hours')}</div>
                </div>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {hours.map((h, i) => (
                    <li key={i} className="flex justify-between gap-3">
                      <span className="text-ink-500">
                        {Array.isArray(h.day) ? h.day.join(', ') : h.day}
                      </span>
                      <span className="font-medium">{h.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}

function InfoCard({ icon, title, lines }) {
  const shown = (lines || []).filter((l) => l != null && String(l).trim() !== '');
  return (
    <div className="card p-5">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-content-center rounded-xl bg-brand-50 text-brand-700">
          <Icon d={icon} className="h-5 w-5" />
        </div>
        <div className="font-semibold">{title}</div>
      </div>
      <div className="mt-2 space-y-0.5 text-sm text-ink-700">
        {shown.length > 0
          ? shown.map((l, i) => <div key={i}>{l}</div>)
          : <div className="text-ink-400">—</div>}
      </div>
    </div>
  );
}
