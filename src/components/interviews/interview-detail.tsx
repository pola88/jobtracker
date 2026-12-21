'use client';

import { Building2, Calendar, Luggage } from 'lucide-react';

import { useLocale, useTranslations } from 'next-intl';

import { getInterviewByIdAction } from '@/actions/interviews';
import { ShowInterviewModalSkeleton } from '@/components/skeletons/show-interview';
import { DialogFooter, DialogHeader } from '@/components/ui/dialog';
import { MEDIUM_DATE_FORMAT, formatDate } from '@/lib/helpers/date';

import { InterviewStatus } from '../interview-status';
import { LoadError } from './load-error';
import { NotesPanel } from './notes-panel';
import { ShowPanel } from './show-panel';
import { StepsPanel } from './steps-panel';
import { useInterviewData } from './use-interview-data';

type InterviewDetailProps = {
  interviewId: string;
};

const loadInterview = async (interviewId: string) => {
  const interview = await getInterviewByIdAction(interviewId);
  if (!interview) throw new Error('Interview not found');
  return interview;
};

export function InterviewDetail({ interviewId }: InterviewDetailProps) {
  const t = useTranslations('interview.detail');
  const locale = useLocale();
  const { data: interview, hasError } = useInterviewData(
    loadInterview,
    interviewId,
  );

  if (hasError) return <LoadError />;
  if (!interview) return <ShowInterviewModalSkeleton />;

  return (
    <>
      <DialogHeader>
        <div className='flex gap-5'>
          <div className='flex-shrink-0 h-14 w-14 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center'>
            <Building2 className='h-7 w-7 text-white' />
          </div>

          <div>
            <h2 className='text-2xl font-semibold text-gray-900'>
              {interview.company}
            </h2>
            <div className='mt-1 flex items-center text-gray-600 gap-2'>
              <Luggage />
              {interview.position}
            </div>
            <div className='mt-2 flex'>
              <Calendar className='mr-1.5' />
              {t('applied_on', {
                date: formatDate(interview.date, MEDIUM_DATE_FORMAT, locale),
              })}
              <InterviewStatus
                interviewId={interview.id}
                status={interview.status}
                className='ml-2'
              />
            </div>
          </div>
        </div>
      </DialogHeader>
      <hr className='-mx-6' />
      <div className='no-scrollbar -mx-4 max-h-9/10 px-4 py-4 flex'>
        <ShowPanel title={t('timeline')}>
          <StepsPanel interviewId={interviewId} />
        </ShowPanel>
        <ShowPanel title={t('notes')}>
          <NotesPanel interviewId={interviewId} />
        </ShowPanel>
      </div>
      <DialogFooter className='mt-6'></DialogFooter>
    </>
  );
}
