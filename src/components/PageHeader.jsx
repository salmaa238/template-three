export default function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <section className="bg-gradient-to-br from-brand-50 via-white to-ink-50 border-b border-ink-100">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
        {eyebrow && (
          <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-600">
            {eyebrow}
          </div>
        )}
        <h1 className="section-title">{title}</h1>
        {subtitle && (
          <p className="mt-3 max-w-2xl text-ink-500">{subtitle}</p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
