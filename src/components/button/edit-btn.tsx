import { Pencil } from 'lucide-react';

import { useTranslations } from 'next-intl';

import Button from './button';

interface EditButtonProps {
  onClick: () => void;
  className?: string;
}
export const EditButton = ({ onClick, className }: EditButtonProps) => {
  const t = useTranslations('common');

  return (
    <Button
      type='button'
      variant='ghost'
      size='icon'
      aria-label={t('edit')}
      onClick={onClick}
      className={className}
    >
      <Pencil className='h-4 w-4' />
    </Button>
  );
};
