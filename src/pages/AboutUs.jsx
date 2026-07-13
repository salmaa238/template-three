import PolicyContent from '../components/PolicyContent.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useRestaurant } from '../api/hooks.js';

export default function AboutUs() {
  const { t } = useT();
  const { data: restaurant } = useRestaurant();
  // Inject the live restaurant name into the default story copy so it never
  // shows the template's brand. (When the owner authors an About page in the
  // admin, PolicyContent renders that rich-text body instead.)
  const subtitle = t('about.subtitle')
    .replace(/\{name\}/g, restaurant?.name || '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return (
    <PolicyContent
      slug="about"
      eyebrow={t('about.eyebrow')}
      title={t('about.title')}
      subtitle={subtitle}
    />
  );
}
