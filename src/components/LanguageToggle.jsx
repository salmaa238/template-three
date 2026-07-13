import { useT } from '../i18n/LanguageContext.jsx';
import { Icon, Icons } from './Icons.jsx';

export default function LanguageToggle({ className = '', variant = 'pill' }) {
  const { lang, toggle, t } = useT();

  if (variant === 'compact') {
    return (
      <button
        onClick={toggle}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 bg-white text-xs font-bold text-ink-700 transition hover:border-brand-500 hover:text-brand-600 ${className}`}
        aria-label={t('common.language')}
        title={t('common.language')}
      >
        {lang === 'en' ? 'ع' : 'EN'}
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 text-xs font-semibold text-ink-700 transition hover:border-brand-500 hover:text-brand-600 ${className}`}
      aria-label={t('common.language')}
      title={t('common.language')}
    >
      <Icon d={Icons.globe} className="h-4 w-4" />
      <span className={lang === 'en' ? 'text-brand-700' : 'opacity-50'}>EN</span>
      <span className="opacity-30">·</span>
      <span className={lang === 'ar' ? 'text-brand-700' : 'opacity-50'}>ع</span>
    </button>
  );
}
