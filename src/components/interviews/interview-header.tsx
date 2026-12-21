import { ChevronLeft, Plus } from 'lucide-react';

import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/button';
import { CompanyAvatar } from '@/components/company-avatar';
import { useHydrated } from '@/hooks/use-hydrated';
import { Link } from '@/i18n/navigation';
import { formatDate } from '@/lib/helpers/date';
import { InterviewDTO } from '@/lib/validators/interview';
import { InterviewStepDTO } from '@/lib/validators/interview-step';

import { InterviewStatus } from '../interview-status';
import { StepProgress } from './step-progress';

type InterviewHeaderProps = {
  interview: InterviewDTO;
  /** Null until they load. */
  steps: InterviewStepDTO[] | null;
  onAddStep: () => void;
};

export const InterviewHeader = ({
  interview,
  steps,
  onAddStep,
}: InterviewHeaderProps) => {
  const t = useTranslations('interview.detail');
  const locale = useLocale();
  const isHydrated = useHydrated();
  const { id, company, position, date, link, status } = interview;

  return (
    <header className='flex flex-col gap-4 border-b bg-card px-5 py-5 md:px-8'>
      <Link
        href='/interviews'
        className='flex items-center gap-1 self-start text-sm font-semibold text-muted-foreground hover:text-foreground'
      >
        <ChevronLeft className='size-4' />
        {t('back')}
      </Link>
      <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
        <div className='flex min-w-0 items-center gap-4'>
          <CompanyAvatar company={company} size='lg' />
          <div className='min-w-0'>
            <h1 className='text-2xl font-bold tracking-tight wrap-anywhere'>
              {company}
            </h1>
            <ul className='mt-1 flex flex-col text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:[&>li+li]:before:mx-1.5 sm:[&>li+li]:before:content-["·"]'>
              {position && <li>{position}</li>}
              <li>
                {isHydrated &&
                  t(status === 'saved' ? 'saved_on' : 'applied_on', {
                    date: formatDate(
                      date,
                      { day: 'numeric', month: 'long', year: 'numeric' },
                      locale,
                    ),
                  })}
              </li>
              {link && (
                <li>
                  <a
                    href={link}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='text-primary hover:underline'
                  >
                    {t('view_posting')}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className='flex shrink-0 items-center justify-between gap-3'>
          {/* The key shows a status that was changed from outside the menu. */}
          <InterviewStatus key={status} interviewId={id} status={status} />
          <Button onClick={onAddStep} disabled={!steps}>
            <Plus />
            {t('add_step')}
          </Button>
        </div>
      </div>
      {steps && <StepProgress steps={steps} />}
    </header>
  );
};
