import { getTranslations } from 'next-intl/server';

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

export default async function InterviewNotFound() {
  const t = await getTranslations('interview.detail');

  return (
    <div className='flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center'>
      <h1 className='text-xl font-bold'>{t('not_found.title')}</h1>
      <p className='text-sm text-muted-foreground'>
        {t('not_found.description')}
      </p>
      <Button asChild variant='outline'>
        <Link href='/interviews'>{t('back')}</Link>
      </Button>
    </div>
  );
}
