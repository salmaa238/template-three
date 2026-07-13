import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useBookings } from '../api/hooks.js';

export default function MyBookings() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const { isAuthenticated, bootstrapping } = useAuth();
  const { data: bookings, loading, error } = useBookings({ skip: !isAuthenticated });

  useEffect(() => {
    if (!bootstrapping && !isAuthenticated) navigate('/login');
  }, [bootstrapping, isAuthenticated, navigate]);

  const [tab, setTab] = useState('upcoming');
  const today = new Date().toISOString().slice(0, 10);

  const items = useMemo(
    () => (bookings || []).map((b) => ({
      id: b.id,
      date: b.date || '',
      time: b.time || '',
      party: b.party || 0,
      status: b.status || '',
      notes: b.notes || '',
    })),
    [bookings]
  );

  const { upcoming, past } = useMemo(() => {
    const up = items.filter((b) => b.date >= today && b.status !== 'cancelled');
    const ps = items.filter((b) => b.date < today || b.status === 'cancelled');
    return { upcoming: up, past: ps };
  }, [items, today]);

  const list = tab === 'upcoming' ? upcoming : past;

  return (
    <>
      <PageHeader
        eyebrow={t('bookings.eyebrow')}
        title={t('bookings.title')}
        subtitle={t('bookings.subtitle')}
      >
        <Link to="/book-table" className="btn-primary">
          <Icon d={Icons.plus} className="h-4 w-4" />
          {t('bookings.newReservation')}
        </Link>
      </PageHeader>
      <section className="mx-auto max-w-5xl px-4 py-10 md:px-8">
        <div className="mb-6 inline-flex rounded-full border border-ink-200 bg-white p-1">
          {[
            { id: 'upcoming', label: `${t('bookings.upcoming')} (${upcoming.length})` },
            { id: 'past', label: `${t('bookings.past')} (${past.length})` },
          ].map((tb) => (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                tab === tb.id ? 'bg-ink-900 text-white' : 'text-ink-700 hover:bg-ink-100'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error.message}
          </div>
        )}

        {loading && items.length === 0 ? (
          <div className="card p-10 text-center text-ink-500">…</div>
        ) : list.length === 0 ? (
          <div className="card p-10 text-center">
            <div className="mx-auto grid h-14 w-14 place-content-center rounded-full bg-ink-100 text-ink-500">
              <Icon d={Icons.calendar} className="h-6 w-6" />
            </div>
            <div className="mt-4 font-display text-lg font-semibold">
              {t('bookings.nothingHere')}
            </div>
            <p className="mt-1 text-sm text-ink-500">
              {tab === 'upcoming' ? t('bookings.noUpcoming') : t('bookings.noPast')}
            </p>
            <Link to="/book-table" className="btn-primary mt-5 inline-flex">
              {t('footer.bookTable')}
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {list.map((b) => {
              let monthLabel = '';
              let dayLabel = '';
              try {
                const d = new Date(b.date);
                if (!isNaN(d.getTime())) {
                  monthLabel = d.toLocaleString(lang, { month: 'short' });
                  dayLabel = String(d.getDate());
                }
              } catch (_) { /* ignore */ }
              return (
                <li key={b.id} className="card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 flex-col items-center justify-center rounded-xl bg-brand-50 text-center font-display text-brand-700">
                        <div className="text-[10px] uppercase leading-none">{monthLabel}</div>
                        <div className="text-lg font-bold leading-tight">{dayLabel}</div>
                      </div>
                      <div>
                        <div className="font-semibold">BK-{b.id}</div>
                        <div className="text-sm text-ink-500">
                          {b.time} · {b.party} {t('book.guests')}
                        </div>
                      </div>
                    </div>
                    <span className="chip bg-ink-100 text-ink-700">{b.status}</span>
                  </div>
                  {b.notes && (
                    <div className="mt-4 rounded-xl bg-ink-50 p-3 text-sm italic text-ink-700">
                      "{b.notes}"
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
