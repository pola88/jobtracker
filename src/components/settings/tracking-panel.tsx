'use client';

import { useTranslations } from 'next-intl';

import { updateTrackingAction } from '@/actions/settings';
import Form from '@/components/form';
import type { FormField } from '@/components/form/types';
import { type TrackingDTO, trackingSchema } from '@/lib/validators/settings';

import { Panel } from '../layout/panel';

const fields: FormField<TrackingDTO>[] = [
  { name: 'staleAfterDays', type: 'number', fullWidth: true },
  { name: 'ghostedAfterDays', type: 'number', fullWidth: true },
];

export const TrackingPanel = (days: TrackingDTO) => {
  const t = useTranslations('settings.tracking');

  return (
    <Panel title={t('title')}>
      <div className='flex flex-col gap-4 p-5'>
        <p className='text-sm text-muted-foreground'>{t('description')}</p>
        <Form<TrackingDTO>
          basei18nkey='settings.tracking.form'
          defaultValues={days}
          onSubmit={updateTrackingAction}
          schema={trackingSchema}
          fields={fields}
        />
      </div>
    </Panel>
  );
};
