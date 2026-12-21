'use client';

import { useState } from 'react';

import { useTranslations } from 'next-intl';

import { changePasswordAction } from '@/actions/settings';
import Form from '@/components/form';
import type { FormField } from '@/components/form/types';
import {
  type ChangePasswordDTO,
  changePasswordSchema,
} from '@/lib/validators/settings';

import { Panel } from '../layout/panel';

const EMPTY_VALUES: ChangePasswordDTO = {
  currentPassword: '',
  newPassword: '',
  repeatedPassword: '',
};

const fields: FormField<ChangePasswordDTO>[] = [
  {
    name: 'currentPassword',
    type: 'password',
    fullWidth: true,
    autoComplete: 'current-password',
  },
  {
    name: 'newPassword',
    type: 'password',
    fullWidth: true,
    autoComplete: 'new-password',
  },
  {
    name: 'repeatedPassword',
    type: 'password',
    fullWidth: true,
    autoComplete: 'new-password',
  },
];

export const PasswordPanel = () => {
  const t = useTranslations('settings.password');
  // A new key empties the form.
  const [savedCount, setSavedCount] = useState(0);

  return (
    <Panel title={t('title')}>
      <div className='flex flex-col gap-4 p-5'>
        <p className='text-sm text-muted-foreground'>{t('description')}</p>
        <Form<ChangePasswordDTO>
          key={savedCount}
          basei18nkey='settings.password.form'
          defaultValues={EMPTY_VALUES}
          onSubmit={changePasswordAction}
          schema={changePasswordSchema}
          fields={fields}
          afterSubmit={(success) => {
            if (success) setSavedCount((count) => count + 1);
          }}
        />
      </div>
    </Panel>
  );
};
