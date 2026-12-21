import { ReactNode } from 'react';

import { useLocale, useTranslations } from 'next-intl';

import { DeleteBtn } from '@/components/interviews-table/deleteBtn';
import { useHydrated } from '@/hooks/use-hydrated';
import { useRouter } from '@/i18n/navigation';
import { formatCompensation } from '@/lib/helpers/compensation';
import { daysFromNow } from '@/lib/helpers/date';
import { getLastStepDate } from '@/lib/helpers/steps';
import { InterviewDTO } from '@/lib/validators/interview';
import { InterviewStepDTO } from '@/lib/validators/interview-step';

import { EditInterviewButton } from './edit-interview-button';

type FactProps = {
  label: string;
  children: ReactNode;
};

const Fact = ({ label, children }: FactProps) => (
  <div className='flex flex-col gap-1.5 border-b pb-5 last:border-b-0'>
    <h3 className='text-xs font-bold tracking-wider text-muted-foreground uppercase'>
      {label}
    </h3>
    {children}
  </div>
);

const TimeFact = ({ label, children }: FactProps) => (
  <div className='flex justify-between gap-3 text-sm'>
    <dt className='text-muted-foreground'>{label}</dt>
    <dd className='font-semibold'>{children}</dd>
  </div>
);

type InterviewFactsProps = {
  interview: InterviewDTO;
  steps: InterviewStepDTO[] | null;
};

export const InterviewFacts = ({ interview, steps }: InterviewFactsProps) => {
  const t = useTranslations('interview');
  const locale = useLocale();
  const router = useRouter();
  const isHydrated = useHydrated();
  const compensation = formatCompensation(interview, locale);
  const lastStepDate = steps && getLastStepDate(steps);

  return (
    <>
      <Fact label={t('detail.compensation')}>
        {compensation ? (
          <>
            <p className='text-xl font-bold'>{compensation}</p>
            <p className='text-sm text-muted-foreground'>
              {t(
                `form.fields.compensationType.values.${interview.compensationType}`,
              )}
            </p>
          </>
        ) : (
          <p className='text-sm text-muted-foreground'>{t('detail.not_set')}</p>
        )}
      </Fact>
      {interview.recruiter && (
        <Fact label={t('detail.contact')}>
          <p className='text-sm font-semibold wrap-anywhere'>
            {interview.recruiter}
          </p>
          {interview.recruiterRole && (
            <p className='text-sm text-muted-foreground wrap-anywhere'>
              {interview.recruiterRole}
            </p>
          )}
        </Fact>
      )}
      {interview.source && (
        <Fact label={t('detail.source')}>
          <p className='text-sm wrap-anywhere'>{interview.source}</p>
        </Fact>
      )}
      <Fact label={t('detail.times')}>
        <dl className='flex flex-col gap-2'>
          <TimeFact
            label={t(
              interview.status === 'saved' ? 'detail.saved' : 'detail.applied',
            )}
          >
            {isHydrated && daysFromNow(interview.date, locale)}
          </TimeFact>
          {lastStepDate && (
            <TimeFact label={t('detail.last_step')}>
              {daysFromNow(lastStepDate, locale)}
            </TimeFact>
          )}
        </dl>
      </Fact>
      <div className='flex flex-wrap gap-2'>
        <EditInterviewButton interview={interview} />
        <DeleteBtn
          interviewId={interview.id}
          label={t('detail.delete')}
          onDeleted={() => router.replace('/interviews')}
        />
      </div>
    </>
  );
};
