import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api, useOrder, useRestaurant } from '../api/hooks.js';

export default function GetHelp() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, isRtl } = useT();
  const { isAuthenticated, bootstrapping } = useAuth();
  const { data: restaurant } = useRestaurant();
  const { data: order } = useOrder(id);

  useEffect(() => {
    if (!bootstrapping && !isAuthenticated) navigate('/login');
  }, [bootstrapping, isAuthenticated, navigate]);

  const issueTypes = [
    { id: 'missing', icon: Icons.bag,   title: t('help.missing'), body: t('help.missingBody') },
    { id: 'wrong',   icon: Icons.close, title: t('help.wrong'),   body: t('help.wrongBody') },
    { id: 'quality', icon: Icons.star,  title: t('help.quality'), body: t('help.qualityBody') },
    { id: 'late',    icon: Icons.clock, title: t('help.late'),    body: t('help.lateBody') },
    { id: 'billing', icon: Icons.user,  title: t('help.billing'), body: t('help.billingBody') },
    { id: 'other',   icon: Icons.bell,  title: t('help.other'),   body: t('help.otherBody') },
  ];

  const [issue, setIssue] = useState(null);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const subject = issueTypes.find((x) => x.id === issue)?.title || 'Help';
      await api.helpOrder(id, { subject, message });
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <section className="bg-gradient-to-br from-brand-50 via-white to-ink-50">
        <div className="mx-auto max-w-xl px-4 py-20 md:px-8">
          <div className="card p-8 text-center">
            <div className="mx-auto grid h-16 w-16 place-content-center rounded-full bg-emerald-500 text-white">
              <Icon d={Icons.check} className="h-8 w-8" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold">{t('help.gotIt')}</h1>
            <p className="mt-2 text-sm text-ink-500">
              {t('help.ticketIn')}{' '}
              <span className="font-semibold text-ink-900">
                #SP-{Math.floor(1000 + Math.random() * 9000)}
              </span>{' '}
              {t('help.forOrder')}{' '}
              <span className="font-semibold text-ink-900">
                {order?.formatted || `ORD-${id}`}
              </span>{' '}
              {t('help.isQueued')}{' '}
              <span className="font-semibold text-ink-900">{t('help.hour')}</span>.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link to="/orders" className="btn-outline flex-1 !py-3">
                {t('help.backOrders')}
              </Link>
              <Link to="/" className="btn-primary flex-1 !py-3">
                {t('help.orderElse')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={`${t('help.orderPrefix')} ${order?.formatted || `ORD-${id}`}`}
        title={t('help.title')}
        subtitle={t('help.subtitle')}
      >
        <button onClick={() => navigate(-1)} className="btn-outline !py-2 !text-sm">
          <Icon d={isRtl ? Icons.chevronRight : Icons.chevronLeft} className="h-4 w-4" />{' '}
          {t('common.back')}
        </button>
      </PageHeader>

      <section className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <form onSubmit={submit} className="space-y-6">
            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="font-display text-lg font-semibold">{t('help.step1')}</div>
                {issue && (
                  <button
                    type="button"
                    onClick={() => setIssue(null)}
                    className="text-xs text-ink-500 hover:text-brand-600"
                  >
                    {t('common.change')}
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {issueTypes.map((ty) => (
                  <button
                    key={ty.id}
                    type="button"
                    onClick={() => setIssue(ty.id)}
                    className={`flex items-start gap-3 rounded-2xl border p-4 text-start transition ${
                      issue === ty.id ? 'border-brand-600 bg-brand-50' : 'border-ink-200 hover:border-ink-500'
                    }`}
                  >
                    <div className={`grid h-10 w-10 flex-shrink-0 place-content-center rounded-xl ${
                      issue === ty.id ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-700'
                    }`}>
                      <Icon d={ty.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-medium">{ty.title}</div>
                      <div className="text-xs text-ink-500">{ty.body}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {issue && (
              <div className="card p-6">
                <div className="mb-3 font-display text-lg font-semibold">{t('help.step2msg')}</div>
                <textarea
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="input min-h-[140px] resize-none"
                  placeholder={t('help.messagePlaceholder')}
                />
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {issue && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-ink-500">{t('help.submitNote')}</div>
                <button type="submit" disabled={submitting} className="btn-primary !py-3 disabled:opacity-60">
                  {submitting ? '…' : t('help.submitBtn')}
                </button>
              </div>
            )}
          </form>

          <aside className="space-y-4">
            <div className="card p-5">
              <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-500">
                {t('help.recap')}
              </div>
              <div className="text-sm">
                <div className="font-semibold">{order?.formatted || `ORD-${id}`}</div>
                <div className="text-ink-500">
                  {order?.date} · {order?.type} · E£{Number(order?.total ?? 0).toFixed(2)}
                </div>
              </div>
              <Link
                to={`/orders/${id}/receipt`}
                className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"
              >
                {t('help.viewReceipt')}
                <Icon d={isRtl ? Icons.chevronLeft : Icons.chevronRight} className="h-4 w-4" />
              </Link>
            </div>

            <div className="card p-5">
              <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-500">
                {t('help.talkToUs')}
              </div>
              <div className="space-y-2">
                {restaurant?.phone && (
                  <ContactRow icon={Icons.phone} title={t('contact.call')} body={restaurant.phone}
                    href={`tel:${restaurant.phone.replace(/[^\d+]/g, '')}`} cta={t('help.callNow')} />
                )}
                {restaurant?.email && (
                  <ContactRow icon={Icons.mail} title={t('contact.emailCard')} body={restaurant.email}
                    href={`mailto:${restaurant.email}?subject=Order ${order?.formatted || id}`} cta={t('help.compose')} />
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function ContactRow({ icon, title, body, cta, href }) {
  const Wrap = href ? 'a' : 'button';
  return (
    <Wrap
      href={href}
      type={href ? undefined : 'button'}
      className="flex w-full items-center gap-3 rounded-xl border border-ink-200 p-3 text-start hover:border-brand-500"
    >
      <div className="grid h-10 w-10 flex-shrink-0 place-content-center rounded-xl bg-brand-50 text-brand-700">
        <Icon d={icon} className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium">{title}</div>
        <div className="truncate text-xs text-ink-500">{body}</div>
      </div>
      <span className="text-xs font-medium text-brand-700">{cta}</span>
    </Wrap>
  );
}
