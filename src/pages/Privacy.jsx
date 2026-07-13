import PolicyContent from '../components/PolicyContent.jsx';
import { useT } from '../i18n/LanguageContext.jsx';

export default function Privacy() {
  const { t } = useT();
  return (
    <PolicyContent
      slug="privacy"
      title={t('privacy.title')}
      subtitle={t('privacy.subtitle')}
      related={[
        { to: '/terms',    label: t('footer.terms') },
        { to: '/refund',   label: t('footer.refund') },
        { to: '/shipping', label: t('footer.shipping') },
      ]}
    />
  );
}
