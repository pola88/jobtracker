import { useTranslations } from 'next-intl';

export const LoadError = () => {
  const t = useTranslations('generic_errors');

  return (
    <p role='alert' className='py-4 text-sm text-destructive'>
      {t('load_failed')}
    </p>
  );
};
