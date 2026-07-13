// Shared renderer for the five "policy" pages (About / Terms / Privacy /
// Refund / Shipping). Pulls the body from /policies/{slug} which the backend
// reads from the corresponding restaurants.* column. The body is rich-text
// HTML authored in the ZAD admin's Trix editor, so it's safe to render.

import { Link } from 'react-router-dom';
import PageHeader from './PageHeader.jsx';
import { Icon, Icons } from './Icons.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { usePolicy } from '../api/hooks.js';

export default function PolicyContent({
  slug,
  title,
  subtitle,
  eyebrow,
  related = [],
}) {
  const { t } = useT();
  const { data, loading, error } = usePolicy(slug);
  const body = (data?.body || '').trim();

  return (
    <>
      <PageHeader
        eyebrow={eyebrow || t('policy.legal')}
        title={title}
        subtitle={subtitle}
      />

      <section className="mx-auto max-w-4xl px-4 py-12 md:px-8">
        <div className="card overflow-hidden p-7 md:p-10">
          {loading && !body ? (
            <Skeleton />
          ) : error ? (
            <ErrorState message={error.message} />
          ) : body ? (
            <article
              className="policy-prose"
              dangerouslySetInnerHTML={{ __html: body }}
            />
          ) : (
            <EmptyState t={t} />
          )}

          {related.length > 0 && (
            <div className="mt-10 border-t border-ink-100 pt-6">
              <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-500">
                {t('policy.related')}
              </div>
              <div className="flex flex-wrap gap-2">
                {related.map((r) => (
                  <Link
                    key={r.to}
                    to={r.to}
                    className="rounded-full border border-ink-200 px-4 py-1.5 text-sm text-ink-700 hover:border-brand-500 hover:text-brand-600"
                  >
                    {r.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function Skeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-5 w-1/3 rounded bg-ink-100" />
      <div className="h-3 w-full rounded bg-ink-100" />
      <div className="h-3 w-full rounded bg-ink-100" />
      <div className="h-3 w-5/6 rounded bg-ink-100" />
      <div className="h-3 w-2/3 rounded bg-ink-100" />
      <div className="mt-6 h-5 w-1/4 rounded bg-ink-100" />
      <div className="h-3 w-full rounded bg-ink-100" />
      <div className="h-3 w-4/5 rounded bg-ink-100" />
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="flex flex-col items-center text-center text-ink-500">
      <div className="grid h-14 w-14 place-content-center rounded-full bg-red-50 text-red-600">
        <Icon d={Icons.close} className="h-6 w-6" />
      </div>
      <div className="mt-3 text-sm">{message}</div>
    </div>
  );
}

function EmptyState({ t }) {
  return (
    <div className="flex flex-col items-center py-8 text-center text-ink-500">
      <div className="grid h-14 w-14 place-content-center rounded-full bg-ink-100 text-ink-500">
        <Icon d={Icons.bell} className="h-6 w-6" />
      </div>
      <div className="mt-4 font-display text-lg font-semibold text-ink-900">
        {t('policy.empty', 'Coming soon')}
      </div>
      <p className="mt-1 max-w-md text-sm">
        {t(
          'policy.emptySub',
          'The restaurant has not published this page yet.'
        )}
      </p>
    </div>
  );
}
