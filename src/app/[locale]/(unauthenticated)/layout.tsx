import { getLocale, getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth';
import { DEFAULT_REDIRECT_PATH } from '@/lib/helpers/redirect';

const UnauthenticatedLayout = async ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  if (await getCurrentUser()) {
    redirect(`/${await getLocale()}${DEFAULT_REDIRECT_PATH}`);
  }

  const t = await getTranslations('home.page');
  return (
    <div className='grid min-h-screen grid-cols-1 lg:grid-cols-2'>
      <section className='flex flex-col justify-between bg-sidebar p-10 text-sidebar-accent-foreground'>
        <div>
          <p className='text-sm uppercase tracking-[0.3em] text-sidebar-highlight'>
            JobTrack
          </p>
          <h1 className='mt-4 text-4xl font-semibold leading-tight'>
            {t('title')}
          </h1>
        </div>
        <p className='text-sm text-sidebar-foreground'>{t('description')}</p>
      </section>
      <section className='flex flex-col justify-center px-8 py-16 sm:px-16'>
        {children}
      </section>
    </div>
  );
};
export default UnauthenticatedLayout;
