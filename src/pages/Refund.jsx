import PolicyContent from '../components/PolicyContent.jsx';
import { useT } from '../i18n/LanguageContext.jsx';

export default function Refund() {
  const { t } = useT();
  return (
    <PolicyContent
      slug="refund"
      title={t('refund.title')}
      subtitle={t('refund.subtitle')}
      related={[
        { to: '/terms',    label: t('footer.terms') },
        { to: '/privacy',  label: t('footer.privacy') },
        { to: '/shipping', label: t('footer.shipping') },
      ]}
    />
  );
}
