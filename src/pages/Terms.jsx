import PolicyContent from '../components/PolicyContent.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useRestaurant } from '../api/hooks.js';

export default function Terms() {
  const { t } = useT();
  const { data: restaurant } = useRestaurant();
  const subtitle = t('terms.subtitle')
    .replace(/\{name\}/g, restaurant?.name || '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return (
    <PolicyContent
      slug="terms"
      title={t('terms.title')}
      subtitle={subtitle}
      related={[
        { to: '/privacy',  label: t('footer.privacy') },
        { to: '/refund',   label: t('footer.refund') },
        { to: '/shipping', label: t('footer.shipping') },
      ]}
    />
  );
}
