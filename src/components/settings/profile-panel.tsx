'use client';

import { useTranslations } from 'next-intl';

import { updateProfileAction } from '@/actions/settings';
import Form from '@/components/form';
import type { FormField } from '@/components/form/types';
import {
  type ProfileDTO,
  type SettingsDTO,
  profileSchema,
} from '@/lib/validators/settings';

import { Panel } from '../layout/panel';
import { LanguageChoice } from './language-choice';

const fields: FormField<ProfileDTO>[] = [
  { name: 'name', type: 'text', fullWidth: true, autoComplete: 'name' },
];

type ProfilePanelProps = Pick<SettingsDTO, 'email' | 'name'>;

export const ProfilePanel = ({ email, name }: ProfilePanelProps) => {
  const t = useTranslations('settings.profile');

  return (
    <Panel title={t('title')}>
      <div className='flex flex-col gap-5 p-5'>
        <dl className='text-sm'>
          <dt className='font-semibold'>{t('email')}</dt>
          <dd className='mt-1 text-muted-foreground wrap-anywhere'>{email}</dd>
        </dl>
        <Form<ProfileDTO>
          basei18nkey='settings.profile.form'
          defaultValues={{ name: name ?? '' }}
          onSubmit={updateProfileAction}
          schema={profileSchema}
          fields={fields}
        />
        <LanguageChoice />
      </div>
    </Panel>
  );
};
