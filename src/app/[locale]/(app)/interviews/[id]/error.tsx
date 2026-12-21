'use client';

import { startTransition } from 'react';

import { useTranslations } from 'next-intl';

import { LoadError } from '@/components/interviews/load-error';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';

type InterviewErrorProps = {
  reset: () => void;
};

export default function InterviewError({ reset }: InterviewErrorProps) {
  const t = useTranslations('interview.detail');
  const router = useRouter();

  // `reset` alone renders the same failed response again.
  const handleRetry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <div className='flex flex-1 flex-col items-center justify-center gap-3 p-8'>
      <LoadError />
      <Button variant='outline' onClick={handleRetry}>
        {t('retry')}
      </Button>
    </div>
  );
}
