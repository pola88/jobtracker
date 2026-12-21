import { useTranslations } from 'next-intl';

type PreparationLabelProps = {
  /** Missing until the steps load. */
  stepTitle?: string;
};

/** Marks a note as the preparation of a step. */
export const PreparationLabel = ({ stepTitle }: PreparationLabelProps) => {
  const t = useTranslations('today');

  return (
    <p className='mb-1.5 text-xs font-bold text-primary wrap-anywhere'>
      {stepTitle ? `${t('prepare')} · ${stepTitle}` : t('prepare')}
    </p>
  );
};
