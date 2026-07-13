import PageHeader from '../components/PageHeader.jsx';
import { Link } from 'react-router-dom';
import { useT } from '../i18n/LanguageContext.jsx';

export default function PolicyPage({ title, subtitle, updated, sections, related = [] }) {
  const { t } = useT();
  return (
    <>
      <PageHeader eyebrow={t('policy.legal')} title={title} subtitle={subtitle}>
        <div className="text-xs text-ink-500">
          {t('policy.lastUpdated')} {updated}
        </div>
      </PageHeader>
      <section className="mx-auto max-w-5xl px-4 py-12 md:px-8">
        <div className="grid gap-10 md:grid-cols-[200px_1fr]">
          <aside className="hidden md:block">
            <div className="sticky top-24">
              <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-500">
                {t('policy.onThisPage')}
              </div>
              <ul className="space-y-1.5 text-sm">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="text-ink-700 hover:text-brand-600"
                    >
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
          <div className="card p-7 md:p-10">
            <div className="prose-content space-y-10">
              {sections.map((s) => (
                <section key={s.id} id={s.id} className="scroll-mt-24">
                  <h2 className="font-display text-2xl font-bold text-ink-900">
                    {s.heading}
                  </h2>
                  <div className="mt-3 space-y-3 leading-relaxed text-ink-700">
                    {s.body.map((p, i) =>
                      typeof p === 'string' ? (
                        <p key={i}>{p}</p>
                      ) : (
                        <ul key={i} className="list-disc space-y-1 ps-5">
                          {p.list.map((li) => (
                            <li key={li}>{li}</li>
                          ))}
                        </ul>
                      )
                    )}
                  </div>
                </section>
              ))}
            </div>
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
        </div>
      </section>
    </>
  );
}
