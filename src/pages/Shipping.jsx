import PolicyContent from '../components/PolicyContent.jsx';
import { useT } from '../i18n/LanguageContext.jsx';

export default function Shipping() {
  const { t } = useT();
  return (
    <PolicyContent
      slug="shipping"
      title={t('shipping.title')}
      subtitle={t('shipping.subtitle')}
      related={[
        { to: '/terms',   label: t('footer.terms') },
        { to: '/privacy', label: t('footer.privacy') },
        { to: '/refund',  label: t('footer.refund') },
      ]}
    />
  );
}
