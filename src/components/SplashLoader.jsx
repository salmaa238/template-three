// Full-screen branded loader. Shown until the /restaurant payload has landed
// (the first time the storefront is opened, OR after the cache is cleared).
//
// The logo + name are rendered when available; otherwise it falls back to a
// neutral spinner so the very first cold-load (no cache, no API yet) still
// looks intentional rather than broken.

export default function SplashLoader({ restaurant }) {
  const logo = restaurant?.logo;
  const name = restaurant?.name;

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="relative grid h-28 w-28 place-content-center">
        {/* Spinning ring around the logo */}
        <span
          className="absolute inset-0 animate-spin rounded-full border-4 border-ink-100 border-t-brand-600"
          style={{ animationDuration: '1.2s' }}
        />
        {logo ? (
          <img
            src={logo}
            alt={name || 'Restaurant logo'}
            className="h-20 w-20 rounded-full bg-white object-cover shadow-soft"
          />
        ) : (
          <div className="grid h-20 w-20 place-content-center rounded-full bg-brand-600 font-display text-3xl font-bold text-white shadow-soft">
            {(name?.[0] || '·').toUpperCase()}
          </div>
        )}
      </div>

      {name ? (
        <div className="mt-6 text-center">
          <div className="font-display text-xl font-bold text-ink-900">{name}</div>
          <div className="mt-1 text-xs uppercase tracking-widest text-ink-500">
            Loading…
          </div>
        </div>
      ) : (
        <div className="mt-6 text-xs uppercase tracking-widest text-ink-500">
          Loading…
        </div>
      )}
    </div>
  );
}
