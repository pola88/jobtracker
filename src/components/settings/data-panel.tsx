'use client';

import { LogOut } from 'lucide-react';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/button';
import { useLogout } from '@/hooks/use-logout';

import { Panel } from '../layout/panel';
import { DeleteAccountDialog } from './delete-account-dialog';
import { ExportButton } from './export-button';

export const DataPanel = () => {
  const t = useTranslations('settings.data');
  const tSidebar = useTranslations('sidebar');
  const { logout, isLoggingOut } = useLogout();

  return (
    <Panel title={t('title')}>
      <div className='flex flex-col divide-y px-5 [&>*]:py-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <p className='text-sm text-muted-foreground'>
            {t('export_description')}
          </p>
          <ExportButton />
        </div>
        {/* Larger screens have it in the sidebar. */}
        <div className='md:hidden'>
          <Button
            variant='outline'
            size='sm'
            onClick={logout}
            isLoading={isLoggingOut}
          >
            <LogOut />
            {tSidebar('logout')}
          </Button>
        </div>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <p className='text-sm text-muted-foreground'>
            {t('delete_description')}
          </p>
          <DeleteAccountDialog />
        </div>
      </div>
    </Panel>
  );
};
