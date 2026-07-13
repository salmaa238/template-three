import { useNavigate, useParams } from 'react-router-dom';
import { Icon, Icons } from '../components/Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useRestaurant, useTable } from '../api/hooks.js';

export default function QRTableLanding() {
  const { t } = useT();
  const { tableId } = useParams();
  const navigate = useNavigate();

  const { data: restaurant } = useRestaurant();
  const { data: table, error: tableError } = useTable(tableId);

  // Display label: prefer the table_code from API; else fall back to the URL param.
  const tableLabel = table?.name || tableId || 'T—';
  // What we forward to /table — pass the hash so the picker can resolve it.
  const forwardHash = table?.hash || tableId || '';

  return (
    <section className="relative min-h-[calc(100vh-64px)] overflow-hidden bg-gradient-to-br from-brand-50 via-white to-ink-50">
      <div className="mx-auto max-w-3xl px-4 py-12 md:px-8 md:py-20">
        <div className="card overflow-hidden">
          <div className="relative h-44 md:h-56">
            {restaurant?.hero_image && (
              <img
                src={restaurant.hero_image}
                alt=""
                className="h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 to-transparent" />
            <div className="absolute bottom-4 start-5 text-white">
              <div className="text-xs uppercase tracking-widest text-white/80">
                {t('qr.welcomeTo')}
              </div>
              <div className="font-display text-3xl font-bold">
                {restaurant?.name || ''}
              </div>
            </div>
          </div>
          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <div className="chip bg-brand-50 text-brand-700">
                <Icon d={Icons.qr} className="h-3.5 w-3.5" /> {t('qr.checkIn')}
              </div>
              <div className="chip bg-ink-100 text-ink-700">
                <Icon d={Icons.table} className="h-3.5 w-3.5" />{' '}
                {t('table.tableNum')} {tableLabel}
              </div>
              {table?.seats > 0 && (
                <div className="chip bg-ink-100 text-ink-700">
                  <Icon d={Icons.user} className="h-3.5 w-3.5" />{' '}
                  {table.seats} {t('table.seats')}
                </div>
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold md:text-4xl">
              {t('qr.hi')}
            </h1>
            <p className="mt-2 text-ink-500">
              {t('qr.youreAt')}{' '}
              <span className="font-semibold text-ink-900">
                {t('table.tableNum')} {tableLabel}
              </span>
              . {t('qr.hint')}
            </p>

            {tableError && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                {tableError.message}
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-ink-100 bg-ink-50 p-4">
                <div className="mb-1 text-xs uppercase tracking-widest text-ink-500">
                  {t('qr.needHelp')}
                </div>
                <div className="text-sm">
                  {t('qr.needHelpBody')}{' '}
                  <span className="font-semibold">"{t('qr.callServer')}"</span>{' '}
                  {t('qr.inMenu')}
                </div>
              </div>
              <div className="rounded-2xl border border-ink-100 bg-ink-50 p-4">
                <div className="mb-1 text-xs uppercase tracking-widest text-ink-500">
                  {t('contact.call')}
                </div>
                <div className="text-sm">
                  {restaurant?.phone || '—'}
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => navigate(`/table?table=${encodeURIComponent(forwardHash)}`)}
                className="btn-primary flex-1 !py-3"
              >
                {t('qr.startOrdering')}
              </button>
              <button
                onClick={() => navigate('/')}
                className="btn-outline flex-1 !py-3"
              >
                {t('qr.justBrowse')}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-ink-500">
          {t('qr.switchTables')}
        </div>
      </div>
    </section>
  );
}
