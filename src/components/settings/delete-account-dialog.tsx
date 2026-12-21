import { useId } from 'react';

import { useTranslations } from 'next-intl';

import { deleteAccountAction } from '@/actions/settings';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRouter } from '@/i18n/navigation';

import { ActionDialog } from '../action-dialog';

export const DeleteAccountDialog = () => {
  const t = useTranslations('settings.data.delete');
  const router = useRouter();
  const passwordId = useId();

  const handleSubmit = async (formData: FormData) => {
    const result = await deleteAccountAction({
      password: String(formData.get('password')),
    });
    if (result.success) {
      router.replace('/login');
      router.refresh();
    }
    return result;
  };

  return (
    <ActionDialog
      triggerLabel={t('trigger')}
      title={t('title')}
      description={t('description')}
      submitLabel={t('submit')}
      submitVariant='destructive'
      successMessage={t('success')}
      onSubmit={handleSubmit}
    >
      <div className='flex flex-col gap-2'>
        <Label htmlFor={passwordId}>{t('password')}</Label>
        <Input
          id={passwordId}
          name='password'
          type='password'
          autoComplete='current-password'
          required
        />
      </div>
    </ActionDialog>
  );
};
